import { describe, expect, it } from "vitest";
import { defaultMatchConfig, scoreMatch } from "@/lib/domains/matching/scorer";
import type { JobMatchInput, ProfileMatchInput } from "@/lib/domains/matching/types";

const job: JobMatchInput = {
  id: "job-test",
  title: "Frontend Engineer",
  requiredSkills: ["React", "TypeScript"],
  preferredSkills: ["Next.js"],
  minYearsExperience: 3,
  roles: ["Frontend Engineer"],
  location: "Lagos",
  workArrangement: "HYBRID",
  salaryMin: 1_000_000_000,
  salaryMax: 1_500_000_000,
};

const perfectProfile: ProfileMatchInput = {
  skills: [
    { name: "React", years: 5 },
    { name: "TypeScript", years: 4 },
    { name: "Next.js", years: 3 },
  ],
  desiredRoles: ["Frontend Engineer"],
  location: "Lagos",
  workArrangements: ["HYBRID"],
  salaryMin: 1_100_000_000,
  salaryMax: 1_600_000_000,
};

describe("rules-based matching", () => {
  it("returns full alignment when every dimension matches", () => {
    const result = scoreMatch(job, perfectProfile);
    expect(result.score).toBe(100);
    expect(result.band).toBe("STRONG");
    expect(result.explanation.missing).toEqual([]);
  });

  it("explains missing required skills without rejecting the candidate", () => {
    const result = scoreMatch(job, { ...perfectProfile, skills: [{ name: "React", years: 5 }] });
    expect(result.score).toBeLessThan(100);
    expect(result.explanation.constraints.join(" ")).toContain("TypeScript");
    expect(result.band).not.toBe("STRONG");
  });

  it("redistributes weight when salary is undisclosed", () => {
    const result = scoreMatch(
      { ...job, salaryMin: undefined, salaryMax: undefined },
      { ...perfectProfile, salaryMin: undefined, salaryMax: undefined },
    );
    expect(result.score).toBe(100);
    expect(result.explanation.dataCompleteness).toBeLessThan(100);
  });

  it("treats remote work as compatible with any location", () => {
    const result = scoreMatch(
      { ...job, workArrangement: "REMOTE", location: "Abuja" },
      { ...perfectProfile, location: "Lagos", workArrangements: ["REMOTE"] },
    );
    expect(result.explanation.matched.join(" ")).toContain("Remote arrangement");
  });

  it("records the config version for reproducibility", () => {
    const result = scoreMatch(job, perfectProfile);
    expect(result.configVersion).toBe(defaultMatchConfig.version);
  });
});
