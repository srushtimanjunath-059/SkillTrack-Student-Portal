import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

const port = Number(process.env.API_PORT || 8787);
const origin = process.env.APP_ORIGIN || "http://localhost:5173";
const jwtSecret = process.env.JWT_SECRET;
if (!process.env.MYSQL_URL || !jwtSecret) throw new Error("MYSQL_URL and JWT_SECRET must be configured");
const pool = mysql.createPool({ uri: process.env.MYSQL_URL, connectionLimit: 10, waitForConnections: true });
const credentials = { "access-control-allow-origin": origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "content-type" };
const loginSchema = z.object({ identifier: z.string().trim().min(1), password: z.string().min(8) });
const registerSchema = z.object({ email: z.string().email(), password: z.string().min(8), name: z.string().trim().min(2).max(120).optional() });
const stateSchema = z.object({ state: z.record(z.string(), z.unknown()) });
function json(res, status, value, extra = {}) { res.writeHead(status, { ...credentials, "content-type": "application/json", ...extra }); res.end(JSON.stringify(value)); }
async function body(req) { let raw = ""; for await (const chunk of req) raw += chunk; return raw ? JSON.parse(raw) : {}; }
function cookie(req, name) { return req.headers.cookie?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1); }
function tokenFor(req) { return cookie(req, "skilltrack_session") || req.headers.authorization?.replace("Bearer ", ""); }
function userId(req) { try { return jwt.verify(tokenFor(req), jwtSecret).sub; } catch { return null; } }
function sessionCookie(token) { return `skilltrack_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800${process.env.NODE_ENV === "production" ? "; Secure" : ""}`; }
function clearCookie() { return "skilltrack_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0"; }
function publicUser(user) { return { id: user.id, email: user.email, name: user.display_name }; }

const server = createServer(async (req, res) => {
  if (req.method === "OPTIONS") { res.writeHead(204, credentials); return res.end(); }
  const path = new URL(req.url, `http://${req.headers.host}`).pathname;
  try {
    if (req.method === "GET" && path === "/api/health") return json(res, 200, { ok: true });
    if (req.method === "POST" && path === "/api/auth/register") {
      const input = registerSchema.parse(await body(req)); const id = randomUUID();
      const passwordHash = await bcrypt.hash(input.password, 12);
      await pool.execute("INSERT INTO users (id, email, display_name, password_hash) VALUES (?, ?, ?, ?)", [id, input.email.toLowerCase(), input.name || input.email.split("@")[0], passwordHash]);
      await pool.execute("INSERT INTO workspace_states (user_id, state) VALUES (?, ?)", [id, JSON.stringify({})]);
      const user = { id, email: input.email.toLowerCase(), display_name: input.name || input.email.split("@")[0] };
      const token = jwt.sign({ sub: id }, jwtSecret, { expiresIn: "7d" });
      return json(res, 201, { user: publicUser(user) }, { "set-cookie": sessionCookie(token) });
    }
    if (req.method === "POST" && path === "/api/auth/login") {
      const input = loginSchema.parse(await body(req)); const identifier = input.identifier.toLowerCase();
      const [rows] = await pool.execute("SELECT id, email, display_name, password_hash FROM users WHERE email = ? OR LOWER(display_name) = ? LIMIT 1", [identifier, identifier]);
      const user = rows[0];
      if (!user || !(await bcrypt.compare(input.password, user.password_hash))) return json(res, 401, { error: "Invalid email or password." });
      const token = jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: "7d" });
      return json(res, 200, { user: publicUser(user) }, { "set-cookie": sessionCookie(token) });
    }
    if (req.method === "POST" && path === "/api/auth/logout") return json(res, 200, { ok: true }, { "set-cookie": clearCookie() });
    const id = userId(req); if (!id) return json(res, 401, { error: "Authentication required." });
    if (req.method === "GET" && path === "/api/state") {
      const [rows] = await pool.execute("SELECT state FROM workspace_states WHERE user_id = ?", [id]); return json(res, 200, { state: rows[0]?.state || {} });
    }
    if (req.method === "PUT" && path === "/api/state") {
      const input = stateSchema.parse(await body(req));
      await pool.execute("INSERT INTO workspace_states (user_id, state) VALUES (?, ?) ON DUPLICATE KEY UPDATE state = VALUES(state)", [id, JSON.stringify(input.state)]); return json(res, 200, { ok: true });
    }
    return json(res, 404, { error: "Not found." });
  } catch (error) {
    if (error?.code === "ER_DUP_ENTRY") return json(res, 409, { error: "An account with that email already exists." });
    if (error instanceof z.ZodError) return json(res, 400, { error: error.issues[0]?.message || "Invalid request." });
    console.error(error); return json(res, 500, { error: "Server error." });
  }
});
server.listen(port, () => console.log(`SkillTrack API listening on http://localhost:${port}`));
