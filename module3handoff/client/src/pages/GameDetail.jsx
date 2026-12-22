import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import {
  getGame,
  listPredictions,
  savePrediction
} from "../api.js";

export default function GameDetail({ token }) {
  const { id } = useParams();

  const [game, setGame] = useState(null);
  const [choice, setChoice] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let ignore = false;

    setGame(null);
    setChoice("");
    setMessage("");
    setError("");

    async function load() {
      try {
        const data = await getGame(id);

        if (!ignore) setGame(data);

        if (token) {
          const predictions = await listPredictions(token);

          const existing = predictions.find(
            p => p.game_id === Number(id)
          );

          if (!ignore && existing) {
            setChoice(existing.choice);
          }
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [id, token]);

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      await savePrediction(id, choice, token);
      setMessage("Prediction saved!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!game) {
    return error
      ? <p role="alert">{error}</p>
      : <p role="status">Loading...</p>;
  }

  const options = [
    {
      value: "team1_close",
      label: `${game.team1} win a close game`
    },
    {
      value: "team1_comfortable",
      label: `${game.team1} win comfortably`
    },
    {
      value: "team2_close",
      label: `${game.team2} win a close game`
    },
    {
      value: "team2_comfortable",
      label: `${game.team2} win comfortably`
    }
  ];

  return (
    <article>
      <Link to="/">Back to Games</Link>

      <h2>{game.team1} vs {game.team2}</h2>
      <p>League: {game.category}</p>

      {!token ? (
        <p>
          <Link to="/login">Log in</Link> to share
          your prediction.
        </p>
      ) : (
        <form onSubmit={handleSave}>
          <fieldset>
            <legend>
              How do you think this game will go?
            </legend>

            {options.map(option => (
              <label key={option.value}
                     className="prediction-option">

                <input
                  type="radio"
                  name="prediction"
                  value={option.value}
                  checked={choice === option.value}
                  onChange={() => {
                    setChoice(option.value);
                    setMessage("");
                  }}
                />

                {option.label}
              </label>
            ))}
          </fieldset>

          <button
            type="submit"
            disabled={!choice || saving}
          >
            {saving ? "Saving..." : "Save Prediction"}
          </button>
        </form>
      )}

      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
    </article>
  );
}