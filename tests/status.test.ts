import { describe, expect, it } from "vitest";
import { canTransitionApplication, nextApplicationStatuses } from "@/lib/domains/applications/status";
import { canTransitionJob, isPubliclyVisible } from "@/lib/domains/jobs/status";

describe("job lifecycle", () => {
  it("allows draft to pending review and active", () => {
    expect(canTransitionJob("DRAFT", "PENDING_REVIEW")).toBe(true);
    expect(canTransitionJob("DRAFT", "ACTIVE")).toBe(true);
  });

  it("hides non-active jobs from public discovery", () => {
    expect(isPubliclyVisible("ACTIVE")).toBe(true);
    expect(isPubliclyVisible("PAUSED")).toBe(false);
    expect(isPubliclyVisible("CLOSED")).toBe(false);
    expect(isPubliclyVisible("REMOVED")).toBe(false);
  });

  it("makes closed and removed terminal", () => {
    expect(canTransitionJob("CLOSED", "ACTIVE")).toBe(false);
    expect(canTransitionJob("REMOVED", "ACTIVE")).toBe(false);
  });
});

describe("application pipeline", () => {
  it("allows employer progression from submitted", () => {
    expect(canTransitionApplication("SUBMITTED", "UNDER_REVIEW")).toBe(true);
    expect(canTransitionApplication("SUBMITTED", "HIRED")).toBe(false);
  });

  it("exposes only allowed next stages", () => {
    expect(nextApplicationStatuses("INTERVIEW")).toEqual(["OFFER", "REJECTED"]);
  });

  it("makes hired, rejected, and withdrawn terminal", () => {
    expect(nextApplicationStatuses("HIRED")).toEqual([]);
    expect(nextApplicationStatuses("REJECTED")).toEqual([]);
    expect(nextApplicationStatuses("WITHDRAWN")).toEqual([]);
  });
});
