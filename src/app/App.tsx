import {
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from "react";

import { Footer } from "../components/layout/Footer.tsx";
import MobileNavigation from "../components/layout/MobileNavigation.tsx";
import NavLinks from "../components/layout/NavLinks.tsx";
import Icon from "../components/ui/Icon.tsx";
import ThemeSelector from "../components/ui/ThemeSelector.tsx";
import { favoriteLeagues } from "../data/leagues/favoriteLeagues.ts";
import { hasLeague } from "../data/leagues/leagues.ts";
import Article from "../pages/Article.tsx";
import Explore from "../pages/Explore.tsx";
import User from "../pages/User.tsx";
import Game from "../pages/Game.tsx";
import GuestHome from "../pages/GuestHome.tsx";
import Home from "../pages/Home.tsx";
import Landing from "../pages/Landing.tsx";
import League from "../pages/League.tsx";
import Leagues from "../pages/Leagues.tsx";
import Login from "../pages/Login.tsx";
import Player from "../pages/Player.tsx";
import Post from "../pages/Post.tsx";
import Privacy from "../pages/Privacy.tsx";
import Profile from "../pages/Profile.tsx";
import Support from "../pages/Support.tsx";
import Team from "../pages/Team.tsx";
import { sessionStore } from "../services/session.ts";
import { Link, goBack, navigate, useRoute } from "./router.tsx";
export default function App() {
  const navigationRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const navigation = navigationRef.current;
    if (!navigation) return;
    const updateHeight = () => {
      document.documentElement.style.setProperty(
        "--navbar-height",
        `${navigation.getBoundingClientRect().height}px`,
      );
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(navigation);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--navbar-height");
    };
  }, []);
  const route = useRoute(),
    session = useSyncExternalStore(
      sessionStore.subscribe,
      sessionStore.getSnapshot,
    ),
    protectedPage = route.path === "/profile";
  useEffect(() => {
    if (!session && protectedPage) navigate("/login/", { replace: true });
    else if (session && route.path === "/login")
      navigate("/home/", { replace: true });
  }, [session, route.path, protectedPage]);
  useEffect(() => {
    const league = new URLSearchParams(route.search).get("league");
    const titles: Record<string, string> = {
      "/": "Your game. Your Tempo.",
      "/home": "Home",
      "/explore": "Explore",
      "/user": "Fan profile",
      "/profile": "Your Profile",
      "/login": "Sign In",
      "/support": "Help & Support",
      "/privacy": "Privacy Policy",
      "/game": "Game",
      "/article": "Article",
      "/post": "Post",
      "/leagues": "Leagues",
      "/team": "Team",
      "/player": "Player",
      "/fighter": "Fighter",
      "/league": hasLeague(league) ? favoriteLeagues[league].label : "League",
    };
    const title = titles[route.path] || "Page not found";
    document.title = title + " | Tempo Sports";
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (route.path === "/privacy") {
      if (!robots) {
        robots = document.createElement("meta");
        robots.name = "robots";
        document.head.append(robots);
      }
      robots.content = "noindex";
    } else robots?.remove();
    if (
      ["/league", "/team"].includes(route.path) &&
      document.activeElement?.closest(".league-detail")
    )
      return;
    requestAnimationFrame(() => {
      if (route.hash) {
        document.getElementById(route.hash.slice(1))?.scrollIntoView();
      } else {
        window.scrollTo(0, 0);
        const heading = document.querySelector<HTMLHeadingElement>("main h1");
        if (heading) {
          heading.setAttribute("tabindex", "-1");
          heading.focus({ preventScroll: true });
        }
      }
    });
  }, [route.path, route.search, route.hash]);
  function logout() {
    void sessionStore.logout();
    navigate("/home/", { replace: true });
  }
  let page;
  switch (route.path) {
    case "/":
      page = <Landing signedIn={Boolean(session)} />;
      break;
    case "/support":
      page = <Support />;
      break;
    case "/privacy":
      page = <Privacy />;
      break;
    case "/login":
      page = <Login />;
      break;
    case "/home":
      page = session ? <Home onLogout={logout} /> : <GuestHome />;
      break;
    case "/explore":
      page = <Explore userId={session?.user?.id ?? null} />;
      break;
    case "/user":
      page = <User search={route.search} />;
      break;
    case "/profile":
      page = session ? <Profile user={session.user} onLogout={logout} /> : null;
      break;
    case "/game":
      page = <Game search={route.search} />;
      break;
    case "/player":
      page = <Player search={route.search} />;
      break;
    case "/fighter":
      page = <Player search={route.search} fighter />;
      break;
    case "/team":
      page = <Team search={route.search} signedIn={Boolean(session)} />;
      break;
    case "/leagues":
      page = <Leagues />;
      break;
    case "/league":
      page = <League search={route.search} signedIn={Boolean(session)} />;
      break;
    case "/post":
      page = <Post search={route.search} />;
      break;
    case "/article":
      page = <Article search={route.search} />;
      break;
    default:
      page = (
        <article className="tempo-info">
          <h1>Page not found</h1>
          <Link to={session ? "/home/" : "/"}>Back to Tempo</Link>
        </article>
      );
  }
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <nav ref={navigationRef} aria-label="Main navigation">
        {[
          "/game",
          "/article",
          "/league",
          "/team",
          "/post",
          "/player",
          "/fighter",
          "/user",
        ].includes(route.path) ? (
          <button
            className="navbar-back"
            type="button"
            onClick={() => goBack(session ? "/home/" : "/")}
            aria-label="Go back"
          >
            <Icon name="chevron-back" />
            <span>Back</span>
          </button>
        ) : (
          <Link to="/" aria-label="Tempo home">
            TEMPO
          </Link>
        )}
        <NavLinks activeKey={`${route.path}:${Boolean(session)}`}>
          <Link
            to="/leagues/"
            aria-current={
              ["/leagues", "/league"].includes(route.path) ? "page" : undefined
            }
          >
            Leagues
          </Link>
          <Link
            to="/home/"
            aria-current={route.path === "/home" ? "page" : undefined}
          >
            Home
          </Link>
          <Link
            to="/explore/"
            aria-current={route.path === "/explore" ? "page" : undefined}
          >
            Explore
          </Link>
          {session ? (
            <Link
              to="/profile/"
              aria-current={route.path === "/profile" ? "page" : undefined}
            >
              Profile
            </Link>
          ) : (
            <Link
              to="/login/"
              aria-current={route.path === "/login" ? "page" : undefined}
            >
              Sign in
            </Link>
          )}
        </NavLinks>
        <ThemeSelector />
        <MobileNavigation
          signedIn={Boolean(session)}
          path={route.path}
          routeKey={`${route.path}${route.search}${route.hash}:${Boolean(session)}`}
        />
      </nav>
      <main id="content">{page}</main>
      <Footer />
    </>
  );
}
