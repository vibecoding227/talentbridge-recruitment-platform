export type MatchInput = {
  candidate: {
    skills: string[];
    experienceYears: number;
    preferredLocations: string[];
    workModes: string[];
    text: string;
    hasSummary: boolean;
  };
  job: {
    requiredSkills: string[];
    preferredSkills: string[];
    experienceLevel: "entry" | "mid" | "senior" | "lead" | "executive";
    city: string | null;
    countryCode: string | null;
    workMode: "remote" | "hybrid" | "on_site";
    text: string;
  };
};

export type MatchResult = {
  score: number;
  breakdown: {
    skills: number;
    experience: number;
    locationAndWorkMode: number;
    keywords: number;
  };
  strengths: string[];
  missingRequirements: string[];
  profileImprovements: string[];
  applicationFocus: string[];
  confidenceWarning: string | null;
};

export interface MatchAnalyzer {
  analyze(input: MatchInput): MatchResult;
}

const experienceTargets = {
  entry: 0,
  mid: 2,
  senior: 5,
  lead: 7,
  executive: 10,
} as const;
const stopWords = new Set([
  "and",
  "the",
  "with",
  "for",
  "that",
  "this",
  "from",
  "your",
  "you",
  "our",
  "are",
  "will",
  "have",
  "into",
  "role",
]);

function normalise(value: string) {
  return value.trim().toLowerCase();
}

function tokens(value: string) {
  return new Set(
    (value.toLowerCase().match(/[a-z0-9+#.]{3,}/g) ?? []).filter(
      (word) => !stopWords.has(word),
    ),
  );
}

export class DeterministicMatchAnalyzer implements MatchAnalyzer {
  analyze(input: MatchInput): MatchResult {
    const candidateSkills = new Set(input.candidate.skills.map(normalise));
    const required = input.job.requiredSkills.map(normalise);
    const preferred = input.job.preferredSkills.map(normalise);
    const matchedRequired = required.filter((skill) =>
      candidateSkills.has(skill),
    );
    const matchedPreferred = preferred.filter((skill) =>
      candidateSkills.has(skill),
    );
    const requiredShare = required.length
      ? matchedRequired.length / required.length
      : 1;
    const preferredShare = preferred.length
      ? matchedPreferred.length / preferred.length
      : 1;
    const skillRatio =
      required.length && preferred.length
        ? requiredShare * 0.75 + preferredShare * 0.25
        : required.length
          ? requiredShare
          : preferred.length
            ? preferredShare
            : 1;
    const skills = Math.round(skillRatio * 45);

    const targetYears = experienceTargets[input.job.experienceLevel];
    const experienceRatio =
      targetYears === 0
        ? 1
        : Math.min(input.candidate.experienceYears / targetYears, 1);
    const experience = Math.round(experienceRatio * 20);

    const workModeMatch = input.candidate.workModes.includes(
      input.job.workMode,
    );
    const locations = input.candidate.preferredLocations.map(normalise);
    const locationMatch =
      input.job.workMode === "remote" && workModeMatch
        ? true
        : [input.job.city, input.job.countryCode]
            .filter(Boolean)
            .some((location) =>
              locations.some(
                (preference) =>
                  preference.includes(normalise(String(location))) ||
                  normalise(String(location)).includes(preference),
              ),
            );
    const locationAndWorkMode =
      (workModeMatch ? 12 : 0) + (locationMatch ? 8 : 0);

    const candidateTokens = tokens(input.candidate.text);
    const jobTokens = tokens(input.job.text);
    const overlap = [...jobTokens].filter((token) =>
      candidateTokens.has(token),
    ).length;
    const keywords = jobTokens.size
      ? Math.round(Math.min(overlap / Math.min(jobTokens.size, 20), 1) * 15)
      : 15;

    const missingRequired = required.filter(
      (skill) => !candidateSkills.has(skill),
    );
    const strengths = [
      matchedRequired.length
        ? `Matches ${matchedRequired.length} required skill${matchedRequired.length === 1 ? "" : "s"}: ${matchedRequired.join(", ")}.`
        : "",
      experienceRatio >= 1
        ? `Experience meets the ${input.job.experienceLevel}-level expectation.`
        : "",
      workModeMatch
        ? `Work-mode preference includes ${input.job.workMode.replaceAll("_", " ")}.`
        : "",
      locationMatch ? "Location preferences align with the role." : "",
    ].filter(Boolean);
    const profileImprovements = [
      !input.candidate.hasSummary ? "Add a focused professional summary." : "",
      !input.candidate.skills.length
        ? "Add verified skills to your profile."
        : "",
      !input.candidate.workModes.length ? "Add work-mode preferences." : "",
      missingRequired.length
        ? `Add evidence for relevant missing skills where truthful: ${missingRequired.join(", ")}.`
        : "",
    ].filter(Boolean);
    const applicationFocus = [
      matchedRequired.length
        ? `Use examples that demonstrate ${matchedRequired.slice(0, 3).join(", ")}.`
        : "Focus on transferable experience related to the core requirements.",
      experienceRatio < 1
        ? "Explain the scope and impact of your most relevant experience."
        : "Highlight outcomes from work at a comparable level of responsibility.",
      !locationMatch || !workModeMatch
        ? "Clarify your location, mobility and work-mode flexibility."
        : "Confirm your aligned location and work preferences.",
    ];
    const incomplete =
      !input.candidate.skills.length ||
      !input.candidate.hasSummary ||
      !input.candidate.workModes.length;
    const breakdown = { skills, experience, locationAndWorkMode, keywords };
    return {
      score: Math.max(
        0,
        Math.min(
          100,
          Object.values(breakdown).reduce((sum, value) => sum + value, 0),
        ),
      ),
      breakdown,
      strengths: strengths.length
        ? strengths
        : [
            "Your application may still show transferable strengths beyond structured profile data.",
          ],
      missingRequirements: missingRequired.length
        ? missingRequired
        : ["No required skill gaps were detected in the structured data."],
      profileImprovements: profileImprovements.length
        ? profileImprovements
        : ["Keep examples specific, current and evidence-based."],
      applicationFocus,
      confidenceWarning: incomplete
        ? "Confidence is limited because one or more profile sections are incomplete."
        : null,
    };
  }
}

export function createMatchAnalyzer(): MatchAnalyzer {
  return new DeterministicMatchAnalyzer();
}
