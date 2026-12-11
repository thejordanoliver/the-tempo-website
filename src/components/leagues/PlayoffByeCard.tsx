import type { PlayoffTeam } from "../../types/playoffs.ts";
import PlayoffTeamRow from "./PlayoffTeamRow.tsx";
export default function PlayoffByeCard({ team }: { team: PlayoffTeam }) {
  return (
    <div className="playoff-card-body">
      <PlayoffTeamRow team={team} bye />
      <aside className="playoff-info">
        <span className="playoff-bye-label">BYE</span>
      </aside>
    </div>
  );
}
