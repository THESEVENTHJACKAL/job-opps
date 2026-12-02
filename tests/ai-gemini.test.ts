import { describe, expect, it, vi } from "vitest";
import { GeminiAIProvider, StubAIProvider, type AIRequest } from "@/lib/domains/ai/gateway";

const request: AIRequest = {
  kind: "CHAT",
  prompt: "Help me prepare for a frontend interview.",
  userId: "seeker-1",
  role: "SEEKER",
  contextRefs: ["conversation:demo"],
};

describe("Gemini AI provider", () => {
  it("sends a guarded prompt and returns labelled, review-gated output", async () => {
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body)) as {
        systemInstruction: { parts: { text: string }[] };
        contents: { parts: { text: string }[] }[];
      };
      expect(body.systemInstruction.parts[0].text).toContain("Never make hiring");
      expect(body.contents[0].parts[0].text).toContain(request.prompt);

      return new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: "Practice explaining a trade-off you made." }] } }],
          usageMetadata: { promptTokenCount: 12, candidatesTokenCount: 18, totalTokenCount: 30 },
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    });

    const provider = new GeminiAIProvider({
      apiKey: "test-key",
      model: "gemini-2.5-flash",
      fetchImpl: fetchMock as unknown as typeof fetch,
    });
    const result = await provider.generate(request);

    expect(fetchMock.mock.calls[0][0]).toContain(
      "models/gemini-2.5-flash:generateContent?key=test-key",
    );
    expect(result).toMatchObject({
      provider: "gemini",
      model: "gemini-2.5-flash",
      stub: false,
      requiresReview: true,
      text: "Practice explaining a trade-off you made.",
      sourceRefs: ["conversation:demo"],
      usage: { promptTokens: 12, completionTokens: 18, totalTokens: 30 },
    });
    expect(result.label).toContain("review before use");
  });

  it("maps provider rate limits to a problem+json-compatible error", async () => {
    const fetchMock = vi.fn(async () => new Response("{}", { status: 429 }));
    const provider = new GeminiAIProvider({
      apiKey: "test-key",
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    await expect(provider.generate(request)).rejects.toMatchObject({
      status: 429,
      code: "RATE_LIMITED",
    });
  });

  it("rejects context refs that are not on the allowlist before calling Gemini", async () => {
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    const provider = new GeminiAIProvider({
      apiKey: "test-key",
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    await expect(
      provider.generate({ ...request, contextRefs: ["cv:private-document"] }),
    ).rejects.toMatchObject({ status: 400, code: "INVALID_CONTEXT_REF" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("keeps the offline stub available when no key is configured", async () => {
    const result = await new StubAIProvider().generate(request);
    expect(result.provider).toBe("stub");
    expect(result.stub).toBe(true);
    expect(result.requiresReview).toBe(true);
  });
});
