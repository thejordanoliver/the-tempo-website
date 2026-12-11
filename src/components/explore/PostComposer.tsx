import type { FormEvent } from "react";
import type { EntityId } from "../../types/sports.ts";
import { useEffect, useRef, useState } from "react";
import { navigate } from "../../app/router.tsx";
import { favoriteLeagues } from "../../data/leagues/favoriteLeagues.ts";
import { sessionStore } from "../../services/session.ts";
import { State } from "../ui/State.tsx";
export default function PostComposer() {
  const [text, setText] = useState(""),
    [league, setLeague] = useState("nba"),
    [error, setError] = useState<string | null>(null),
    [pending, setPending] = useState(false);
  const busy = useRef(false),
    mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text.trim() || busy.current) return;
    busy.current = true;
    setPending(true);
    setError(null);
    try {
      const data = await sessionStore.request<{ post?: { id?: EntityId } }>(
        `/api/forum/league/${encodeURIComponent(league)}`,
        { method: "POST", body: JSON.stringify({ text: text.trim(), league }) },
      );
      if (!data.post?.id)
        throw new Error(
          "Couldn’t open your post. Check the forum before posting again.",
        );
      if (mounted.current)
        navigate(`/post/?id=${encodeURIComponent(data.post.id)}`);
    } catch (error) {
      if (mounted.current)
        setError(
          error instanceof Error ? error.message : "Couldn’t create the post.",
        );
    } finally {
      busy.current = false;
      if (mounted.current) setPending(false);
    }
  }
  return (
    <form className="explore-composer" onSubmit={submit}>
      <label>
        League
        <select
          value={league}
          disabled={pending}
          onChange={(event) => setLeague(event.target.value)}
        >
          {Object.entries(favoriteLeagues).map(([id, item]) => (
            <option key={id} value={id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Post
        <textarea
          rows={4}
          maxLength={5000}
          value={text}
          disabled={pending}
          placeholder="Write a post…"
          onChange={(event) => setText(event.target.value)}
        />
      </label>
      <State error={error} />
      <button
        type="submit"
        className="tempo-button"
        disabled={pending || !text.trim()}
      >
        {pending ? "Posting…" : "Post"}
      </button>
    </form>
  );
}
