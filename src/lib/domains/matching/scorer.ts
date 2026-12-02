import type {
  DimensionScore,
  JobMatchInput,
  MatchBand,
  MatchConfig,
  MatchDimension,
  MatchExplanation,
  MatchResult,
  ProfileMatchInput,
} from "./types";

export const defaultMatchConfig: MatchConfig = {
  version: "rules-v1",
  weights: {
    requiredSkills: 35,
    relevantExperience: 25,
    roleAlignment: 15,
    location: 10,
    preferredSkills: 10,
    salary: 5,
  },
  thresholds: { strong: 80, good: 60, partial: 40 },
};

const labels: Record<MatchDimension, string> = {
  requiredSkills: "Required skills",
  relevantExperience: "Relevant experience",
  roleAlignment: "Role alignment",
  location: "Location / work arrangement",
  preferredSkills: "Preferred skills",
  salary: "Salary compatibility",
};

const norm = (value: string) => value.trim().toLowerCase();

function overlap(left: string[], right: string[]) {
  const set = new Set(right.map(norm));
  return left.filter((item) => set.has(norm(item)));
}

interface RawDimension {
  raw: number;
  available: boolean;
  detail: string;
}

function computeDimension(
  dimension: MatchDimension,
  job: JobMatchInput,
  profile: ProfileMatchInput,
): RawDimension {
  switch (dimension) {
    case "requiredSkills": {
      if (!job.requiredSkills.length) {
        return { raw: 1, available: false, detail: "No required skills stated by the employer." };
      }
      const matched = overlap(job.requiredSkills, profile.skills.map((skill) => skill.name));
      return {
        raw: matched.length / job.requiredSkills.length,
        available: true,
        detail: `${matched.length} of ${job.requiredSkills.length} required skills matched.`,
      };
    }
    case "relevantExperience": {
      if (job.minYearsExperience <= 0) {
        return { raw: 1, available: true, detail: "No minimum experience stated." };
      }
      const years = Math.max(0, ...profile.skills.map((skill) => skill.years ?? 0));
      return {
        raw: Math.min(1, years / job.minYearsExperience),
        available: true,
        detail: `${years} years evidenced against a ${job.minYearsExperience}-year minimum.`,
      };
    }
    case "roleAlignment": {
      if (!job.roles.length) {
        return { raw: 1, available: false, detail: "No role taxonomy supplied for this job." };
      }
      const matched = overlap(job.roles, profile.desiredRoles);
      return {
        raw: matched.length / job.roles.length,
        available: true,
        detail: matched.length
          ? `Desired role matches: ${matched.join(", ")}.`
          : "No overlap with your desired roles.",
      };
    }
    case "location": {
      const remote = job.workArrangement === "REMOTE" || profile.workArrangements.includes("REMOTE");
      if (remote) {
        return { raw: 1, available: true, detail: "Remote arrangement matches your preference." };
      }
      if (norm(job.location) === norm(profile.location)) {
        return { raw: 1, available: true, detail: `Located in ${job.location}.` };
      }
      if (profile.openToRelocation) {
        return { raw: 0.6, available: true, detail: `Different location (${job.location}); you are open to relocation.` };
      }
      return { raw: 0, available: true, detail: `Location mismatch (${job.location}).` };
    }
    case "preferredSkills": {
      if (!job.preferredSkills.length) {
        return { raw: 1, available: false, detail: "No preferred skills stated by the employer." };
      }
      const matched = overlap(job.preferredSkills, profile.skills.map((skill) => skill.name));
      return {
        raw: matched.length / job.preferredSkills.length,
        available: true,
        detail: `${matched.length} of ${job.preferredSkills.length} preferred skills matched.`,
      };
    }
    case "salary": {
      if (
        job.salaryMin == null ||
        job.salaryMax == null ||
        profile.salaryMin == null ||
        profile.salaryMax == null
      ) {
        return { raw: 1, available: false, detail: "Salary range not disclosed on one or both sides." };
      }
      const overlaps = job.salaryMin <= profile.salaryMax && profile.salaryMin <= job.salaryMax;
      if (overlaps) return { raw: 1, available: true, detail: "Salary ranges overlap." };
      const gap = Math.min(Math.abs(job.salaryMin - profile.salaryMax), Math.abs(profile.salaryMin - job.salaryMax));
      const tolerance = Math.max(job.salaryMin, profile.salaryMin) * 0.2;
      if (gap <= tolerance) {
        return { raw: 0.5, available: true, detail: "Salary ranges are close but do not overlap." };
      }
      return { raw: 0, available: true, detail: "Salary ranges do not overlap." };
    }
  }
}

function bandFor(score: number, config: MatchConfig): MatchBand {
  if (score >= config.thresholds.strong) return "STRONG";
  if (score >= config.thresholds.good) return "GOOD";
  if (score >= config.thresholds.partial) return "PARTIAL";
  return "WEAK";
}

/** Rules-based, explainable alignment score. Advisory only; never auto-rejects. */
export function scoreMatch(
  job: JobMatchInput,
  profile: ProfileMatchInput,
  config: MatchConfig = defaultMatchConfig,
): MatchResult {
  const dimensions = (Object.keys(config.weights) as MatchDimension[]).map((dimension) => {
    const weight = config.weights[dimension];
    const computed = computeDimension(dimension, job, profile);
    return {
      dimension,
      label: labels[dimension],
      weight,
      raw: computed.raw,
      available: computed.available,
      detail: computed.detail,
      contribution: computed.available ? computed.raw * weight : 0,
    } satisfies DimensionScore;
  });

  const activeWeight = dimensions.filter((d) => d.available).reduce((sum, d) => sum + d.weight, 0);
  const totalWeight = dimensions.reduce((sum, d) => sum + d.weight, 0);
  const score = activeWeight > 0
    ? Math.round((dimensions.reduce((sum, d) => sum + d.contribution, 0) / activeWeight) * 1000) / 10
    : 0;

  const explanation: MatchExplanation = {
    summary: `${bandFor(score, config)} match — ${score}% alignment with the listed criteria.`,
    matched: dimensions.filter((d) => d.available && d.raw >= 0.8).map((d) => d.detail),
    partial: dimensions.filter((d) => d.available && d.raw >= 0.4 && d.raw < 0.8).map((d) => d.detail),
    missing: dimensions.filter((d) => d.available && d.raw < 0.4).map((d) => d.detail),
    constraints: [],
    dataCompleteness: Math.round((activeWeight / totalWeight) * 100),
    disclaimer: "Alignment with listed criteria only; not a prediction of hiring success.",
  };

  const missingRequired = overlap(
    job.requiredSkills,
    profile.skills.map((skill) => skill.name),
  );
  const unmetRequired = job.requiredSkills.filter((skill) => !missingRequired.includes(skill));
  if (unmetRequired.length) {
    explanation.constraints.push(`Missing required skill: ${unmetRequired.join(", ")}.`);
  }
  if (job.minYearsExperience > Math.max(0, ...profile.skills.map((skill) => skill.years ?? 0))) {
    explanation.constraints.push(`Experience below the stated ${job.minYearsExperience}-year minimum.`);
  }

  return {
    jobId: job.id,
    score,
    band: bandFor(score, config),
    dimensions,
    explanation,
    configVersion: config.version,
  };
}
