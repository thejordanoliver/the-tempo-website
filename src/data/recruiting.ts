import type { EntityId, ScoreValue, TeamIdentity } from "../types/sports.ts";

interface SchoolPrediction {
  team_id?: number;
  team_name?: string;
  school_slug?: string;
  team_title?: string;
  percentage?: number;
  confidence_score?: number;
  confidence_text?: string;
  matched_by?: string;
  href?: string;
  image_url?: string;
}

export interface Recruit {
  id?: EntityId;
  name?: string;
  position?: string;
  image_url?: string;
  height?: ScoreValue;
  weight?: ScoreValue;
  high_school?: string;
  hometown?: string;
  committed_team_id?: EntityId | null;
  committed_team_name?: string;
  committed_school_logo_url?: string;
  predicted_team_id?: EntityId | null;
  predicted_team_name?: string;
  projected_team_id?: EntityId | null;
  predicted_schools?: SchoolPrediction[] | string | null;
  offers?: unknown[] | string | null;
  is_committed?: boolean;
  is_signed?: boolean;
  is_enrolled?: boolean;
  industry_national_rank?: number;
  industry_position_rank?: number;
  industry_state_rank?: number;
  industry_rating?: ScoreValue;
  industry_stars?: number;
  national_rank?: number;
  position_rank?: number;
  state_rank?: number;
  score?: ScoreValue;
  stars?: number;
}

export interface RecruitingTeamRanking {
  team_id?: EntityId;
  team_name?: string;
  rank?: ScoreValue;
  previous_rank?: ScoreValue;
  points?: ScoreValue;
  total_commits?: number;
  five_stars?: number;
  four_stars?: number;
  three_stars?: number;
  average_rating?: ScoreValue;
}

function filterRecruitCommitments<T extends Recruit>(
  recruits: T[],
  { id, name, shortName, fullName }: TeamIdentity,
) {
  const teamId = String(id);
  const teamNames = [name, shortName, fullName]
    .map((value) => value?.trim().toLowerCase())
    .filter(Boolean);
  return recruits.filter((recruit) => {
    if (!recruit.is_committed && !recruit.is_signed && !recruit.is_enrolled) {
      return false;
    }
    if (recruit.committed_team_id != null) {
      return String(recruit.committed_team_id) === teamId;
    }
    const school = recruit.committed_team_name?.trim().toLowerCase();
    return Boolean(school && teamNames.includes(school));
  });
}
function parseJsonArray<T>(value: T[] | string | null | undefined): T[] {
  if (Array.isArray(value)) {
    return value;
  }
  if (typeof value !== "string" || value.trim().length === 0) {
    return [];
  }
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
function normalizePredictedSchool(prediction: SchoolPrediction | null) {
  const teamName =
    typeof prediction?.team_name === "string"
      ? prediction.team_name.trim()
      : "";
  if (!prediction || !teamName) {
    return null;
  }
  return {
    team_id:
      typeof prediction.team_id === "number" &&
      Number.isFinite(prediction.team_id)
        ? prediction.team_id
        : null,
    team_name: teamName,
    school_slug: prediction.school_slug ?? null,
    team_title: prediction.team_title ?? null,
    percentage:
      typeof prediction.percentage === "number" &&
      Number.isFinite(prediction.percentage)
        ? prediction.percentage
        : null,
    confidence_score:
      typeof prediction.confidence_score === "number" &&
      Number.isFinite(prediction.confidence_score)
        ? prediction.confidence_score
        : null,
    confidence_text: prediction.confidence_text ?? null,
    matched_by: prediction.matched_by ?? null,
    href: prediction.href ?? null,
    image_url: prediction.image_url ?? null,
  };
}
function normalizeRecruit<T extends Recruit>(recruit: T) {
  const predictedSchools = parseJsonArray<SchoolPrediction>(
    recruit.predicted_schools,
  )
    .map(normalizePredictedSchool)
    .filter((prediction) => prediction != null);
  return {
    ...recruit,
    committed_team_id: recruit.committed_team_id ?? null,
    predicted_team_id: recruit.predicted_team_id ?? null,
    projected_team_id: recruit.projected_team_id ?? null,
    offers: parseJsonArray(recruit.offers),
    predicted_schools: predictedSchools,
  };
}
function getRecruitRanking(recruit: Recruit, source: string) {
  return source === "industry"
    ? {
        national: recruit.industry_national_rank ?? null,
        position: recruit.industry_position_rank ?? null,
        state: recruit.industry_state_rank ?? null,
        rating: recruit.industry_rating ?? null,
        stars: recruit.industry_stars ?? null,
      }
    : {
        national: recruit.national_rank,
        position: recruit.position_rank,
        state: recruit.state_rank,
        rating: recruit.score,
        stars: recruit.stars,
      };
}
function formatRecruitRating(value: unknown) {
  if (
    value === null ||
    String(value).trim() === "" ||
    !Number.isFinite(Number(value))
  )
    return "\u2014";
  return Number(value)
    .toFixed(2)
    .replace(/\.?0+$/, "");
}
function getRecruitStatus(recruit: Recruit) {
  if (recruit.is_enrolled) return "Enrolled";
  if (recruit.is_signed) return "Signed";
  if (recruit.is_committed) return "Committed";
  return recruit.is_committed === false ? "Uncommitted" : "Status unavailable";
}
export {
  filterRecruitCommitments,
  formatRecruitRating,
  getRecruitRanking,
  getRecruitStatus,
  normalizeRecruit,
};
