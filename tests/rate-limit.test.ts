import { describe, expect, it } from "vitest";
import { hitRateLimit } from "@/lib/rate-limit";

describe("in-memory rate limiter", () => {
  it("allows the limit, blocks the next hit, then resets after the window", () => {
    const key = `test-${Math.random()}`;
    const start = 1_000_000;

    expect(hitRateLimit(key, 2, 1_000, start)).toBe(false);
    expect(hitRateLimit(key, 2, 1_000, start)).toBe(false);
    expect(hitRateLimit(key, 2, 1_000, start)).toBe(true);
    expect(hitRateLimit(key, 2, 1_000, start + 1_001)).toBe(false);
  });
});
