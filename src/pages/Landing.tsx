import { Link } from "../app/router.tsx";
import Icon from "../components/ui/Icon.tsx";
import "./Landing.css";

export default function Landing({ signedIn = false }) {
  return (
    <>
      <section className="landing-hero" aria-labelledby="landing-title">
        <h1 id="landing-title">
          YOUR GAME.
          <br />
          YOUR TEMPO.
        </h1>
        <p>Scores, news, and fan conversations.</p>
        <div className="landing-actions">
          <Link className="tempo-button" to="/home/">
            Scores &amp; news <Icon name="arrow-forward" size={18} />
          </Link>
          {!signedIn && (
            <Link className="landing-sign-in" to="/login/">
              Sign in
            </Link>
          )}
        </div>
      </section>
      <section
        className="landing-features"
        id="explore"
        aria-label="Tempo features"
      >
        <div>
          <h2>Scores &amp; schedules</h2>
          <p>Find matchups and game details.</p>
        </div>
        <div>
          <h2>Your favorites</h2>
          <p>Follow your teams and leagues.</p>
        </div>
        <div>
          <h2>Fan conversations</h2>
          <p>Talk sports in forums and game chats.</p>
        </div>
      </section>
    </>
  );
}
