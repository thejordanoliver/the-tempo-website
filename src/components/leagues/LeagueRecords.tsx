import type { DraftResponse } from "../../types/draft.ts";
import type { RankingsResponse } from "../../types/standings.ts";
import type { ChampionsResponse } from "../mma/UFCChampions.tsx";
import type { ForumPost } from "../forums/ForumPosts.tsx";
import { readableDate } from "../../utils/dates.ts";
import ForumPosts from "../forums/ForumPosts.tsx";
import UFCChampions from "../mma/UFCChampions.tsx";
import { Table } from "../ui/Table.tsx";
import DraftList from "./DraftList.tsx";
import Empty from "./EmptyLeagueState.tsx";
import StandingsName from "./StandingsName.tsx";
const list = <T,>(value?: T[]): T[] => (Array.isArray(value) ? value : []);
export interface RecordsResponse
  extends DraftResponse,
    RankingsResponse,
    ChampionsResponse {
  transactions?: {
    date?: string;
    team?: { name?: string };
    description?: string;
  }[];
  posts?: ForumPost[];
}
export function LeagueRecords({
  data,
  tab,
  league,
}: {
  data: RecordsResponse | null;
  tab: string;
  league: string;
}) {
  if (tab === "transactions") {
    const rows = list(data?.transactions);
    return rows.length ? (
      <div className="league-feed">
        {rows.map((item, index) => (
          <article key={index}>
            <p className="small">
              {readableDate(item.date)} · {item.team?.name}
            </p>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
    ) : (
      <Empty>No transactions.</Empty>
    );
  }
  if (tab === "draft") {
    const rows = list(data?.picks);
    return data && rows.length ? (
      <>
        <p>
          {data.displayName} · {data.status?.label}
        </p>
        <DraftList data={data} league={league} />
      </>
    ) : (
      <Empty>No draft picks for this year.</Empty>
    );
  }
  if (tab === "champions") return <UFCChampions data={data} />;
  if (tab === "rankings") {
    const raw = data?.rankings;
    const groups = Array.isArray(raw) ? raw : list(raw?.all);
    return groups.some((group) => list(group.ranks).length) ? (
      <>
        {groups.map((group, index) => (
          <section className="league-table-section" key={index}>
            <h3>{group.shortName || group.name || "Rankings"}</h3>
            <Table
              headers={["Rank", "Team", "Record", "Points"]}
              rows={list(group.ranks).map((row) => [
                row.current,
                <StandingsName team={row.team || {}} league={league} />,
                row.recordSummary,
                row.points,
              ])}
            />
          </section>
        ))}
      </>
    ) : (
      <Empty>No rankings available.</Empty>
    );
  }
  if (tab === "forum") {
    const posts = list(data?.posts);
    return posts.length ? (
      <ForumPosts posts={posts} />
    ) : (
      <Empty>No discussions yet.</Empty>
    );
  }
  return <Empty />;
}
