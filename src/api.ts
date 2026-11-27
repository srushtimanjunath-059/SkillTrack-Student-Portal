const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8787/api";
async function request(path: string, options: RequestInit = {}) {
  const response = await fetch(`${API_URL}${path}`, { ...options, credentials: "include", headers: { "content-type": "application/json", ...options.headers } });
  const result = await response.json(); if (!response.ok) throw new Error(result.error || "Request failed"); return result;
}
export const api = {
  login: async (identifier: string, password: string) => { const result = await request("/auth/login", { method: "POST", body: JSON.stringify({ identifier, password }) }); return result.user; },
  loadState: () => request("/state"),
  saveState: (state: unknown) => request("/state", { method: "PUT", body: JSON.stringify({ state }) }),
};
