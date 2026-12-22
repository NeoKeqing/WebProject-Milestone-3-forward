import { useState } from "react";
import { login, register } from "../api.js";

export default function Auth({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      if (isRegister) {
        await register(username, password);
      }

      const data = await login(username, password);
      onLogin(data.token);

    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2>{isRegister ? "Create Account" : "Log In"}</h2>

      <form onSubmit={handleSubmit}>
        <label>
          Username
          <input
            value={username}
            onChange={e => setUsername(e.target.value)}
            required
          />
        </label>

        <label>
            Password
            <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                minLength={isRegister ? 8 : undefined}
                aria-describedby={isRegister ? "password-hint" : undefined}
                required
            />
            </label>

            {isRegister && (
            <small id="password-hint">
                Password must contain at least 8 characters.
            </small>
            )}

        <button type="submit" disabled={busy}>
          {busy
            ? "Please wait..."
            : isRegister ? "Register" : "Log In"}
        </button>
      </form>

      {error && <p role="alert">{error}</p>}

      <button onClick={() => {
        setIsRegister(!isRegister);
        setError("");
      }}>
        {isRegister
          ? "Already have an account?"
          : "Create an account"}
      </button>
    </section>
  );
}