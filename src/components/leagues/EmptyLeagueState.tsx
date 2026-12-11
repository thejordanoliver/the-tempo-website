import { State } from "../ui/State.tsx";
export default function EmptyLeagueState({ children = "No results." }) {
  return <State empty={children} />;
}
