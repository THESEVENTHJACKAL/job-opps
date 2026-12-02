"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function AiSuggestion({
  title,
  text,
  onConfirm,
}: {
  title: string;
  text: string;
  onConfirm?: () => void;
}) {
  const [state, setState] = useState<"shown" | "confirmed" | "discarded">("shown");

  return (
    <div className="rounded-2xl border border-caramel/30 bg-caramel/5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 font-semibold text-coffee">
          <Sparkles size={16} className="text-caramel" aria-hidden="true" />
          {title}
        </p>
        <Badge tone="accent">AI suggestion · review before use</Badge>
      </div>

      {state === "discarded" ? (
        <p className="mt-3 text-sm text-coffee/70">Suggestion discarded. Your content was not changed.</p>
      ) : (
        <>
          <p className="mt-3 whitespace-pre-line text-sm text-coffee/80">{text}</p>
          {state === "confirmed" ? (
            <p className="mt-3 text-sm font-semibold text-emerald-800">Confirmed — ready to use.</p>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                onClick={() => {
                  setState("confirmed");
                  onConfirm?.();
                }}
              >
                Use this suggestion
              </Button>
              <Button variant="outline" onClick={() => setState("discarded")}>
                Discard
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
