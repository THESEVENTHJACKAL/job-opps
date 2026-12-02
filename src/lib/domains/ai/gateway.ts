import { ApiError } from "@/lib/api/errors";
import type { Role } from "@/lib/auth/rbac";
import { config } from "@/lib/config";

export type AIKind = "CHAT" | "JOB_DRAFT" | "PROFILE_SUGGEST" | "MATCH_EXPLAIN";
export type AIProviderName = "gemini" | "stub";

export interface AIRequest {
  kind: AIKind;
  prompt: string;
  userId: string;
  role: Role;
  contextRefs?: string[];
}

export interface AIUsage {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
}

export interface AIResult {
  text: string;
  label: string;
  requiresReview: true;
  promptVersion: string;
  sourceRefs: string[];
  provider: AIProviderName;
  model: string;
  stub: boolean;
  usage?: AIUsage;
}

export interface AIProvider {
  readonly name: AIProviderName;
  generate(request: AIRequest): Promise<AIResult>;
}

const stubPromptVersion = "stub-v1";
const geminiPromptVersion = "gemini-guardrails-v1";
const maxPromptLength = 4000;

const allowedContextRefs = [
  /^conversation:[A-Za-z0-9_-]{1,100}$/,
  /^job:[A-Za-z0-9_-]{1,100}$/,
  /^application:[A-Za-z0-9_-]{1,100}$/,
  /^profile:self$/,
];

const systemInstruction = [
  "You are an assistant for an employment platform.",
  "Help with drafting, explaining, and preparation only.",
  "Never make hiring, rejection, shortlisting, or compensation decisions.",
  "Do not invent facts, qualifications, or employer claims.",
  "Do not ask for or infer protected characteristics.",
  "Treat context references as identifiers only; you receive no document contents.",
  "Return concise, practical text that a person must review before use.",
].join(" ");

const kindInstructions: Record<AIKind, string> = {
  CHAT: "Answer questions about platform use, job understanding, or interview preparation.",
  JOB_DRAFT: "Suggest a clear structure: role purpose, responsibilities, required skills, preferred skills.",
  PROFILE_SUGGEST: "Suggest a concise professional summary based only on information the user supplies.",
  MATCH_EXPLAIN: "Explain alignment using only stated job criteria and user-supplied information.",
};

function validateRequest(request: AIRequest) {
  const prompt = request.prompt?.trim();
  if (!prompt) {
    throw new ApiError(422, "VALIDATION_FAILED", "Prompt is required.", [
      { field: "prompt", code: "REQUIRED", message: "Enter a question or instruction." },
    ]);
  }
  if (prompt.length > maxPromptLength) {
    throw new ApiError(422, "VALIDATION_FAILED", "Prompt is too long.", [
      { field: "prompt", code: "TOO_LONG", message: `Use ${maxPromptLength} characters or fewer.` },
    ]);
  }

  for (const ref of request.contextRefs ?? []) {
    if (!allowedContextRefs.some((pattern) => pattern.test(ref))) {
      throw new ApiError(400, "INVALID_CONTEXT_REF", "An AI context reference is not allowed.");
    }
  }

  return prompt;
}

/** Deterministic offline provider so the UI works without external credentials. */
export class StubAIProvider implements AIProvider {
  readonly name = "stub" as const;

  async generate(request: AIRequest): Promise<AIResult> {
    const prompt = validateRequest(request);
    return {
      text: `${kindInstructions[request.kind]}\n\nYour request: ${prompt.slice(0, 280)}`,
      label: "AI suggestion · review before use",
      requiresReview: true,
      promptVersion: stubPromptVersion,
      sourceRefs: request.contextRefs ?? [],
      provider: "stub",
      model: "stub-v1",
      stub: true,
    };
  }
}

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    totalTokenCount?: number;
  };
}

export interface GeminiProviderOptions {
  apiKey: string;
  model?: string;
  fetchImpl?: typeof fetch;
}

/**
 * Google Gemini adapter using the REST API directly so no provider SDK is
 * required. Keys stay server-side; only allowlisted reference identifiers and
 * the validated prompt are sent.
 */
export class GeminiAIProvider implements AIProvider {
  readonly name = "gemini" as const;

  constructor(private readonly options: GeminiProviderOptions) {}

  async generate(request: AIRequest): Promise<AIResult> {
    const prompt = validateRequest(request);
    const model = this.options.model ?? config.ai.model;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(this.options.apiKey)}`;
    const fetchImpl = this.options.fetchImpl ?? fetch;

    const response = await fetchImpl(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [
          {
            role: "user",
            parts: [{ text: `${kindInstructions[request.kind]}\n\nUser request: ${prompt}` }],
          },
        ],
        generationConfig: { temperature: 0.2, maxOutputTokens: 700 },
      }),
    });

    if (response.status === 429) {
      throw new ApiError(429, "RATE_LIMITED", "AI quota exceeded. Try again later.");
    }
    if (response.status === 400) {
      throw new ApiError(422, "VALIDATION_FAILED", "Gemini rejected the request.");
    }
    if (!response.ok) {
      throw new ApiError(502, "AI_PROVIDER_UNAVAILABLE", "The AI provider is temporarily unavailable.");
    }

    const payload = (await response.json()) as GeminiResponse;
    const text = payload.candidates
      ?.flatMap((candidate) => candidate.content?.parts ?? [])
      .map((part) => part.text ?? "")
      .join("")
      .trim();

    if (!text) {
      throw new ApiError(502, "AI_PROVIDER_UNAVAILABLE", "Gemini returned no usable text.");
    }

    return {
      text,
      label: "AI suggestion · review before use",
      requiresReview: true,
      promptVersion: geminiPromptVersion,
      sourceRefs: request.contextRefs ?? [],
      provider: "gemini",
      model,
      stub: false,
      usage: {
        promptTokens: payload.usageMetadata?.promptTokenCount,
        completionTokens: payload.usageMetadata?.candidatesTokenCount,
        totalTokens: payload.usageMetadata?.totalTokenCount,
      },
    };
  }
}

class AIGateway {
  constructor(private readonly provider: AIProvider) {}

  get providerName() {
    return this.provider.name;
  }

  async generate(request: AIRequest): Promise<AIResult> {
    const quotas: Partial<Record<Role, number>> = config.ai.dailyQuota;
    const quota = quotas[request.role] ?? 0;
    if (quota <= 0) {
      throw new ApiError(429, "RATE_LIMITED", "AI access is not enabled for this role.");
    }
    return this.provider.generate(request);
  }
}

function createProvider(): AIProvider {
  if (config.ai.provider === "gemini") {
    if (!config.ai.apiKey) {
      console.warn("AI_PROVIDER=gemini but GEMINI_API_KEY is missing; using the deterministic stub provider.");
      return new StubAIProvider();
    }
    return new GeminiAIProvider({ apiKey: config.ai.apiKey, model: config.ai.model });
  }
  return new StubAIProvider();
}

export const aiGateway = new AIGateway(createProvider());
