async function request(path, options = {}, token) {
  const res = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (res.status === 204) return null;

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(
      body?.error?.message ?? `Request failed: ${res.status}`
    );
  }

  return body;
}

// Authentication
export const register = (username, password) =>
  request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });

export const login = (username, password) =>
  request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });

// Games
export const listGames = () => request("/api/games");

export const getGame = id => request(`/api/games/${id}`);

export const createGame = (game, token) =>
  request("/api/games", {
    method: "POST",
    body: JSON.stringify(game),
  }, token);

export const updateGame = (id, game, token) =>
  request(`/api/games/${id}`, {
    method: "PUT",
    body: JSON.stringify(game),
  }, token);

export const deleteGame = (id, token) =>
  request(`/api/games/${id}`, {
    method: "DELETE",
  }, token);

// Fan predictions
export const listPredictions = token =>
  request("/api/predictions", {}, token);

export const savePrediction = (gameId, choice, token) =>
  request(`/api/predictions/${gameId}`, {
    method: "PUT",
    body: JSON.stringify({ choice }),
  }, token);