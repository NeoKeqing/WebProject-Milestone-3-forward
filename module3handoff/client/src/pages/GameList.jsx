import { useEffect, useState } from "react";
import { Link } from "react-router";
import { listGames } from "../api.js";

export default function GameList() {
  const [status, setStatus] = useState("loading");
  const [games, setGames] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    listGames()
      .then((data) => {
        if (!ignore) {
          setGames(data);
          setStatus("success");
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message);
          setStatus("error");
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

}

  if (status === "loading") return <p role="status">Loading games…</p>;
  if (status === "error") return <p role="alert">Could not load games. {error}</p>;
  if (games.length === 0) return <p>No games yet.</p>;

  return (
  <section>
    <h2>Featured Games</h2>

    <ul>
      {games.map((r) => (
        <li key={r.id}>
          <Link to={`/games/${r.id}`}>
            {r.team1} vs {r.team2}
          </Link>

          <p>League: {r.category}</p>
          <p>Status: {r.isOpen ? "Open" : "Closed"}</p>
        </li>
      ))}
    </ul>
  </section>
);
