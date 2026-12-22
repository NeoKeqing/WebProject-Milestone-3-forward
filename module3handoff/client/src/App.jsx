import { useState } from "react";
import {
  Link,
  Route,
  Routes,
  useNavigate
} from "react-router";

import GameList from "./pages/GameList.jsx";
import GameDetail from "./pages/GameDetail.jsx";
import Auth from "./pages/Auth.jsx";

export default function App() {
  const [token, setToken] = useState(null);
  const navigate = useNavigate();

  function handleLogin(newToken) {
    setToken(newToken);
    navigate("/");
  }

  function handleLogout() {
    setToken(null);
    navigate("/");
  }

  return (
    <>
      <header>
        <h1>PlayFair</h1>
        <p>Sports Fan Predictions</p>

        <nav>
          <Link to="/">Games</Link>

          {" | "}

          {token ? (
            <button onClick={handleLogout}>
              Log Out
            </button>
          ) : (
            <Link to="/login">Log In</Link>
          )}
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<GameList />} />

          <Route
            path="/games/:id"
            element={<GameDetail token={token} />}
          />

          <Route
            path="/login"
            element={<Auth onLogin={handleLogin} />}
          />
        </Routes>
      </main>

      <footer>
        PlayFair — Sports Fan Community
      </footer>
    </>
  );
}