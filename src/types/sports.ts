export type EntityId = string | number;
export type ScoreValue = string | number;
export type GameSide = "away" | "home";

export interface TeamIdentity {
  id?: EntityId;
  name?: string;
  shortName?: string;
  short_name?: string;
  fullName?: string;
  displayName?: string;
  abbreviation?: string;
  code?: string;
  logo?: string;
  logoDark?: string | null;
  logoLight?: string;
  rank?: number;
  record?: string;
  score?: ScoreValue | null;
  color?: string;
  primaryColor?: string;
}

export interface FavoriteTeam extends TeamIdentity {
  id: EntityId;
  league: string;
}

export interface GameStatus {
  type?: { state?: string; description?: string; completed?: boolean };
  state?: string;
  description?: string;
  shortDetail?: string;
  detail?: string;
  completed?: boolean;
  period?: ScoreValue;
  displayClock?: string;
  clock?: ScoreValue;
}

export interface GameCardData {
  id?: EntityId;
  uid?: string;
  date?: string;
  startDate?: string;
  status?: GameStatus;
  headline?: string;
  broadcasts?: Broadcast[];
  home?: TeamIdentity;
  away?: TeamIdentity;
  matchupPriority?: number[];
  situation?: { possession?: EntityId; downDistanceText?: string };
}

export interface NewsArticle {
  id: EntityId;
  keyId?: string;
  image?: string;
  headline?: string;
  description?: string;
  sport?: string;
  published?: string;
  source?: string;
  byline?: string;
}

export interface NewsResponse {
  articles?: NewsArticle[];
  hasMore?: boolean;
}

export interface Venue {
  name?: string;
  fullName?: string;
  court?: string;
  address?: {
    city?: string;
    state?: string;
    country?: string;
    formatted?: string;
    street?: string;
    postalCode?: string;
    zipCode?: string;
  };
  image?: string;
  images?: { href?: string }[];
  capacity?: number;
  grass?: boolean;
  indoor?: boolean;
}

export interface GameDetails {
  headline?: string;
  broadcasts?: Broadcast[];
  broadcast?: string;
  venueInfo?: Venue;
  venue?: Venue;
  attendance?: number;
}

export type Broadcast =
  | string
  | { names?: string[]; media?: { shortName?: string } };

export interface Competitor extends TeamIdentity {
  headshot?: string;
  headshot_url?: string;
  flag?: string;
  flags?: string[];
  country?: string;
  winner?: boolean;
  serving?: boolean;
}

export interface ScoreboardGame extends GameCardData {
  name?: string;
  shortName?: string;
  tournamentName?: string;
  round?: { name?: string };
  competitors?: Competitor[];
  fights?: ScoreboardGame[];
  mainEvent?: ScoreboardGame;
  method?: string;
  weightClass?: string;
  cardSegment?: string;
  venue?: Venue;
  circuit?: { name?: string };
  competitions?: {
    id?: EntityId;
    type?: { name?: string; text?: string };
    date?: string;
    status?: GameStatus;
  }[];
  drivers?: {
    position?: ScoreValue;
    fullName?: string;
    displayName?: string;
    name?: string;
    team?: string;
  }[];
  teams?: (TeamIdentity & { homeAway?: GameSide })[];
}

export interface TeamGroup {
  team?: TeamIdentity;
  homeAway?: GameSide;
}

export interface GameStat {
  name: string;
  displayName?: string;
  displayValue?: ScoreValue;
}

interface GameLeader {
  athlete?: Competitor & { jersey?: ScoreValue };
  statistics?: GameStat[];
  mainStat?: { value?: ScoreValue };
  displayValue?: ScoreValue;
  value?: ScoreValue;
}

export interface Play {
  id?: EntityId;
  text: string;
  period?: { number?: ScoreValue };
  sequenceNumber?: ScoreValue;
  wallclock?: string;
  clock?: string | { displayValue?: string; value?: ScoreValue };
  team?: TeamIdentity;
  teamId?: EntityId;
  type?: { text?: string };
  eventLabel?: string;
  shortDescription?: string;
  awayScore?: ScoreValue;
  homeScore?: ScoreValue;
}

export interface GameScore extends GameCardData {
  home: TeamIdentity;
  away: TeamIdentity;
  periodScores?: { period: ScoreValue; away?: ScoreValue; home?: ScoreValue }[];
  teamStats?: (TeamGroup & { stats: GameStat[] })[];
  leaders?: (TeamGroup & {
    leaders?: { name: string; displayName?: string; leaders?: GameLeader[] }[];
  })[];
  plays?: Play[];
}

export interface GameResponse {
  score?: GameScore;
  details?: GameDetails;
}
