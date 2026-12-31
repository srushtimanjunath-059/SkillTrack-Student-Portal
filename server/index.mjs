import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

function loadEnvFallback() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

loadEnvFallback();

const port = Number(process.env.API_PORT || 8787);
const configuredOrigin = process.env.APP_ORIGIN || "http://localhost:8443";
const allowedOrigins = new Set([
  configuredOrigin,
  "http://localhost:8443",
  "http://127.0.0.1:8443",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);
const jwtSecret = process.env.JWT_SECRET;

if (!process.env.MYSQL_URL || !jwtSecret) {
  throw new Error("MYSQL_URL and JWT_SECRET must be configured in .env");
}

const pool = mysql.createPool({
  uri: process.env.MYSQL_URL,
  connectionLimit: 10,
  waitForConnections: true,
});

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function corsHeaders(req) {
  const reqOrigin = req.headers.origin;
  const allowOrigin =
    reqOrigin && allowedOrigins.has(reqOrigin) ? reqOrigin : configuredOrigin;
  return {
    "access-control-allow-origin": allowOrigin,
    "access-control-allow-credentials": "true",
    "access-control-allow-headers": "content-type, authorization",
    "access-control-allow-methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    vary: "Origin",
  };
}

function json(req, res, status, value, extra = {}) {
  res.writeHead(status, {
    ...corsHeaders(req),
    "content-type": "application/json",
    ...extra,
  });
  res.end(JSON.stringify(value));
}

async function body(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 1_048_576) {
      throw new HttpError(413, "Request payload is too large.");
    }
  }
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw new HttpError(400, "Invalid JSON payload.");
  }
}

function cookie(req, name) {
  return req.headers.cookie
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}

function tokenFor(req) {
  return (
    cookie(req, "skilltrack_session") ||
    req.headers.authorization?.replace(/^Bearer\s+/i, "")
  );
}

function userId(req) {
  try {
    const token = tokenFor(req);
    if (!token) return null;
    return jwt.verify(token, jwtSecret).sub || null;
  } catch {
    return null;
  }
}

function sessionCookie(token) {
  return `skilltrack_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800${
    process.env.NODE_ENV === "production" ? "; Secure" : ""
  }`;
}

function clearCookie() {
  return "skilltrack_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0";
}

function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.display_name,
  };
}

const optionalString = (max = 255) =>
  z.preprocess(
    (v) => (v === null || v === undefined ? undefined : String(v).trim()),
    z.string().max(max).optional()
  );

const optionalDate = z.preprocess(
  (v) => {
    if (v === null || v === undefined) return null;
    const s = String(v).trim();
    return s === "" ? null : s;
  },
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Deadline must be in YYYY-MM-DD format.")
    .nullable()
);

const optionalTime = z.preprocess(
  (v) => {
    if (v === null || v === undefined) return null;
    const s = String(v).trim();
    if (s === "") return null;
    if (/^\d{1,2}:\d{2}$/.test(s)) {
      const [h, m] = s.split(":");
      return `${h.padStart(2, "0")}:${m}:00`;
    }
    return s;
  },
  z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, "Time must be in HH:MM format.")
    .nullable()
);

const progressField = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? 0 : Number(v)),
  z.number().int().min(0).max(100)
);

const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Username or email is required."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

const registerSchema = z.object({
  email: z.string().trim().email("Valid email address is required."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120).optional(),
});

const profileSchema = z.object({
  name: z.string().trim().min(2, "Display name must be at least 2 characters.").max(120),
});

const stateSchema = z.object({
  state: z.record(z.string(), z.unknown()),
});

const skillSchema = z.object({
  name: z.string().trim().min(1, "Skill name is required.").max(100),
  category: optionalString(100),
  status: optionalString(50),
  progress: progressField.default(0),
  deadline: optionalDate.default(null),
  organization: optionalString(120),
  location: optionalString(150),
});

const internshipSchema = z.object({
  name: z.string().trim().min(1, "Internship name is required.").max(150),
  organization: optionalString(120),
  category: optionalString(100),
  skills: optionalString(2000),
  mode: optionalString(50),
  status: optionalString(50),
  deadline: optionalDate.default(null),
  location: optionalString(150),
  progress: progressField.default(0),
});

const hackathonSchema = z.object({
  name: z.string().trim().min(1, "Hackathon name is required.").max(150),
  organization: optionalString(120),
  category: optionalString(100),
  skills: optionalString(2000),
  mode: optionalString(50),
  status: optionalString(50),
  deadline: optionalDate.default(null),
  location: optionalString(150),
  progress: progressField.default(0),
});

const goalSchema = z.object({
  name: z.string().trim().min(1, "Goal name is required.").max(150),
  notes: optionalString(4000),
  organization: optionalString(120),
  mode: optionalString(50),
  status: optionalString(50),
  deadline: optionalDate.default(null),
  progress: progressField.default(0),
});

const milestoneSchema = z.object({
  goal_id: z.coerce.number().int().positive("Valid goal_id is required."),
  name: z.string().trim().min(1, "Milestone name is required.").max(150),
  status: optionalString(50),
  deadline: optionalDate.default(null),
  progress: progressField.default(0),
});

const calendarSchema = z.object({
  name: z.string().trim().min(1, "Event name is required.").max(150),
  deadline: optionalDate.default(null),
  mode: optionalTime.default(null),
  category: optionalString(100),
  notes: optionalString(4000),
  location: optionalString(150),
  organization: optionalString(120),
});

const toNull = (v) => (v && v.length > 0 ? v : null);

async function fetchSkills(uid) {
  const [rows] = await pool.execute(
    `SELECT id, skill_name AS name, COALESCE(category, '') AS category,
            COALESCE(proficiency, 'Beginner') AS status, COALESCE(progress, 0) AS progress,
            COALESCE(DATE_FORMAT(deadline, '%Y-%m-%d'), '') AS deadline,
            COALESCE(organization, '') AS organization,
            COALESCE(location, '') AS location,
            '' AS mode, '' AS skills,
            DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at
     FROM skills
     WHERE user_id = ?
     ORDER BY id DESC`,
    [uid]
  );
  return rows;
}

async function fetchInternships(uid) {
  const [rows] = await pool.execute(
    `SELECT id, internship_name AS name,
            COALESCE(organization, '') AS organization,
            COALESCE(category, '') AS category,
            COALESCE(skills_required, '') AS skills,
            COALESCE(work_mode, '') AS mode,
            COALESCE(status, 'Saved') AS status,
            COALESCE(DATE_FORMAT(deadline, '%Y-%m-%d'), '') AS deadline,
            COALESCE(location, '') AS location,
            COALESCE(progress, 0) AS progress,
            DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at
     FROM internships
     WHERE user_id = ?
     ORDER BY id DESC`,
    [uid]
  );
  return rows;
}

async function fetchHackathons(uid) {
  const [rows] = await pool.execute(
    `SELECT id, hackathon_name AS name,
            COALESCE(organization, '') AS organization,
            COALESCE(category, '') AS category,
            COALESCE(skills_required, '') AS skills,
            COALESCE(participation_mode, '') AS mode,
            COALESCE(status, 'Saved') AS status,
            COALESCE(DATE_FORMAT(deadline, '%Y-%m-%d'), '') AS deadline,
            COALESCE(location, '') AS location,
            COALESCE(progress, 0) AS progress,
            DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at
     FROM hackathons
     WHERE user_id = ?
     ORDER BY id DESC`,
    [uid]
  );
  return rows;
}

async function fetchGoals(uid) {
  const [rows] = await pool.execute(
    `SELECT id, goal_name AS name,
            COALESCE(description, '') AS notes,
            COALESCE(priority, 'Medium') AS mode,
            COALESCE(status, 'Not Started') AS status,
            COALESCE(DATE_FORMAT(deadline, '%Y-%m-%d'), '') AS deadline,
            COALESCE(progress, 0) AS progress,
            'Career Goal' AS category,
            COALESCE(description, '') AS organization,
            '' AS location,
            '' AS skills,
            DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at
     FROM career_goals
     WHERE user_id = ?
     ORDER BY id DESC`,
    [uid]
  );
  return rows;
}

async function fetchMilestones(uid, goalId = null) {
  if (goalId !== null) {
    const [rows] = await pool.execute(
      `SELECT m.id, m.goal_id, m.milestone_name AS name,
              COALESCE(m.status, 'Not Started') AS status,
              COALESCE(DATE_FORMAT(m.deadline, '%Y-%m-%d'), '') AS deadline,
              COALESCE(m.progress, 0) AS progress,
              DATE_FORMAT(m.created_at, '%Y-%m-%d %H:%i:%s') AS created_at
       FROM milestones m
       INNER JOIN career_goals g ON g.id = m.goal_id
       WHERE g.user_id = ? AND m.goal_id = ?
       ORDER BY m.id DESC`,
      [uid, goalId]
    );
    return rows;
  }
  const [rows] = await pool.execute(
    `SELECT m.id, m.goal_id, m.milestone_name AS name,
            COALESCE(m.status, 'Not Started') AS status,
            COALESCE(DATE_FORMAT(m.deadline, '%Y-%m-%d'), '') AS deadline,
            COALESCE(m.progress, 0) AS progress,
            DATE_FORMAT(m.created_at, '%Y-%m-%d %H:%i:%s') AS created_at
     FROM milestones m
     INNER JOIN career_goals g ON g.id = m.goal_id
     WHERE g.user_id = ?
     ORDER BY m.id DESC`,
    [uid]
  );
  return rows;
}

async function fetchCalendar(uid) {
  const [rows] = await pool.execute(
    `SELECT id, event_name AS name,
            COALESCE(DATE_FORMAT(event_date, '%Y-%m-%d'), '') AS deadline,
            COALESCE(TIME_FORMAT(event_time, '%H:%i'), '') AS mode,
            COALESCE(category, 'Event') AS category,
            COALESCE(description, '') AS notes,
            COALESCE(description, '') AS location,
            '' AS organization,
            CASE
              WHEN event_date IS NOT NULL AND event_date < CURDATE() THEN 'Completed'
              ELSE 'Upcoming'
            END AS status,
            0 AS progress,
            '' AS skills,
            DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at
     FROM calendar_events
     WHERE user_id = ?
     ORDER BY event_date ASC, id DESC`,
    [uid]
  );
  return rows;
}

const server = createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, corsHeaders(req));
    return res.end();
  }

  const parsedUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathName = parsedUrl.pathname;

  try {
    if (req.method === "GET" && pathName === "/api/health") {
      await pool.query("SELECT 1");
      return json(req, res, 200, { ok: true, database: "connected" });
    }

    // REGISTER
    if (req.method === "POST" && pathName === "/api/auth/register") {
      const input = registerSchema.parse(await body(req));
      const id = randomUUID();
      const email = input.email.toLowerCase();
      const displayName = input.name || email.split("@")[0];
      const passwordHash = await bcrypt.hash(input.password, 12);

      await pool.execute(
        "INSERT INTO users (id, email, display_name, password_hash) VALUES (?, ?, ?, ?)",
        [id, email, displayName, passwordHash]
      );

      await pool.execute(
        "INSERT INTO workspace_states (user_id, state) VALUES (?, ?)",
        [id, JSON.stringify({})]
      );

      const user = { id, email, display_name: displayName };
      const token = jwt.sign({ sub: id }, jwtSecret, { expiresIn: "7d" });

      return json(
        req,
        res,
        201,
        { user: publicUser(user) },
        { "set-cookie": sessionCookie(token) }
      );
    }

    // LOGIN
    if (req.method === "POST" && pathName === "/api/auth/login") {
      const input = loginSchema.parse(await body(req));
      const identifier = input.identifier.toLowerCase();

      const [rows] = await pool.execute(
        "SELECT id, email, display_name, password_hash FROM users WHERE email = ? OR LOWER(display_name) = ? LIMIT 1",
        [identifier, identifier]
      );

      const user = rows[0];
      if (!user || !(await bcrypt.compare(input.password, user.password_hash))) {
        return json(req, res, 401, { error: "Invalid email or password." });
      }

      const token = jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: "7d" });

      return json(
        req,
        res,
        200,
        { user: publicUser(user) },
        { "set-cookie": sessionCookie(token) }
      );
    }

    // DEMO USER LOGIN (uses real MySQL account without overwriting other accounts)
    if (req.method === "POST" && pathName === "/api/auth/demo") {
      const demoEmail = "demo@skilltrack.app";
      const [rows] = await pool.execute(
        "SELECT id, email, display_name FROM users WHERE email = ? LIMIT 1",
        [demoEmail]
      );
      let user = rows[0];
      if (!user) {
        const id = randomUUID();
        const passwordHash = await bcrypt.hash("demo1234", 12);
        await pool.execute(
          "INSERT INTO users (id, email, display_name, password_hash) VALUES (?, ?, ?, ?)",
          [id, demoEmail, "Alex Kim", passwordHash]
        );
        await pool.execute(
          "INSERT IGNORE INTO workspace_states (user_id, state) VALUES (?, ?)",
          [id, JSON.stringify({})]
        );
        user = { id, email: demoEmail, display_name: "Alex Kim" };
      }

      const token = jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: "7d" });
      return json(
        req,
        res,
        200,
        { user: publicUser(user) },
        { "set-cookie": sessionCookie(token) }
      );
    }

    // LOGOUT
    if (req.method === "POST" && pathName === "/api/auth/logout") {
      return json(req, res, 200, { ok: true }, { "set-cookie": clearCookie() });
    }

    // AUTHENTICATION CHECK
    const uid = userId(req);
    if (!uid) {
      return json(req, res, 401, { error: "Authentication required." });
    }

    // CURRENT USER
    if (req.method === "GET" && pathName === "/api/auth/me") {
      const [rows] = await pool.execute(
        "SELECT id, email, display_name FROM users WHERE id = ? LIMIT 1",
        [uid]
      );
      if (!rows[0]) {
        return json(req, res, 401, { error: "Session user no longer exists." });
      }
      return json(req, res, 200, { user: publicUser(rows[0]) });
    }

    // UPDATE PROFILE NAME
    if (req.method === "PUT" && pathName === "/api/auth/profile") {
      const input = profileSchema.parse(await body(req));
      await pool.execute("UPDATE users SET display_name = ? WHERE id = ?", [
        input.name,
        uid,
      ]);
      const [rows] = await pool.execute(
        "SELECT id, email, display_name FROM users WHERE id = ? LIMIT 1",
        [uid]
      );
      return json(req, res, 200, { user: publicUser(rows[0]), ok: true });
    }

    // UNIFIED SYNC ENDPOINT FOR POLLING & INITIAL LOAD
    if (req.method === "GET" && pathName === "/api/sync") {
      const [
        [userRows],
        skills,
        internships,
        hackathons,
        goals,
        milestones,
        calendar,
        [stateRows],
      ] = await Promise.all([
        pool.execute(
          "SELECT id, email, display_name FROM users WHERE id = ? LIMIT 1",
          [uid]
        ),
        fetchSkills(uid),
        fetchInternships(uid),
        fetchHackathons(uid),
        fetchGoals(uid),
        fetchMilestones(uid),
        fetchCalendar(uid),
        pool.execute("SELECT state FROM workspace_states WHERE user_id = ?", [uid]),
      ]);

      if (!userRows[0]) {
        return json(req, res, 401, { error: "Session user no longer exists." });
      }

      return json(req, res, 200, {
        user: publicUser(userRows[0]),
        skills,
        internships,
        hackathons,
        goals,
        milestones,
        calendar,
        state: stateRows[0]?.state || {},
        syncedAt: new Date().toISOString(),
      });
    }

    // ---------------- SKILLS CRUD ----------------
    if (req.method === "GET" && pathName === "/api/skills") {
      const skills = await fetchSkills(uid);
      return json(req, res, 200, { skills });
    }

    if (req.method === "POST" && pathName === "/api/skills") {
      const input = skillSchema.parse(await body(req));
      const [result] = await pool.execute(
        `INSERT INTO skills
         (user_id, skill_name, category, proficiency, progress, deadline, organization, location)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          uid,
          input.name,
          toNull(input.category),
          toNull(input.status) || "Beginner",
          input.progress,
          input.deadline,
          toNull(input.organization),
          toNull(input.location),
        ]
      );
      const skills = await fetchSkills(uid);
      const created = skills.find((s) => s.id === result.insertId) || null;
      return json(req, res, 201, { id: result.insertId, skill: created, ok: true });
    }

    const skillMatch = pathName.match(/^\/api\/skills\/(\d+)$/);
    if (skillMatch && req.method === "PUT") {
      const skillId = Number(skillMatch[1]);
      const input = skillSchema.parse(await body(req));
      const [result] = await pool.execute(
        `UPDATE skills SET
           skill_name = ?,
           category = ?,
           proficiency = ?,
           progress = ?,
           deadline = ?,
           organization = ?,
           location = ?
         WHERE id = ? AND user_id = ?`,
        [
          input.name,
          toNull(input.category),
          toNull(input.status) || "Beginner",
          input.progress,
          input.deadline,
          toNull(input.organization),
          toNull(input.location),
          skillId,
          uid,
        ]
      );
      if (result.affectedRows === 0) {
        return json(req, res, 404, { error: "Skill not found." });
      }
      const skills = await fetchSkills(uid);
      const updated = skills.find((s) => s.id === skillId) || null;
      return json(req, res, 200, { skill: updated, ok: true });
    }

    if (skillMatch && req.method === "DELETE") {
      const skillId = Number(skillMatch[1]);
      const [result] = await pool.execute(
        "DELETE FROM skills WHERE id = ? AND user_id = ?",
        [skillId, uid]
      );
      if (result.affectedRows === 0) {
        return json(req, res, 404, { error: "Skill not found." });
      }
      return json(req, res, 200, { ok: true });
    }

    // ---------------- INTERNSHIPS CRUD ----------------
    if (req.method === "GET" && pathName === "/api/internships") {
      const internships = await fetchInternships(uid);
      return json(req, res, 200, { internships });
    }

    if (req.method === "POST" && pathName === "/api/internships") {
      const input = internshipSchema.parse(await body(req));
      const [result] = await pool.execute(
        `INSERT INTO internships
         (user_id, internship_name, organization, category, skills_required, work_mode, status, deadline, location, progress)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          uid,
          input.name,
          toNull(input.organization),
          toNull(input.category),
          toNull(input.skills),
          toNull(input.mode),
          toNull(input.status) || "Saved",
          input.deadline,
          toNull(input.location),
          input.progress,
        ]
      );
      const internships = await fetchInternships(uid);
      const created = internships.find((r) => r.id === result.insertId) || null;
      return json(req, res, 201, {
        id: result.insertId,
        internship: created,
        ok: true,
      });
    }

    const internshipMatch = pathName.match(/^\/api\/internships\/(\d+)$/);
    if (internshipMatch && req.method === "PUT") {
      const internshipId = Number(internshipMatch[1]);
      const input = internshipSchema.parse(await body(req));
      const [result] = await pool.execute(
        `UPDATE internships SET
           internship_name = ?,
           organization = ?,
           category = ?,
           skills_required = ?,
           work_mode = ?,
           status = ?,
           deadline = ?,
           location = ?,
           progress = ?
         WHERE id = ? AND user_id = ?`,
        [
          input.name,
          toNull(input.organization),
          toNull(input.category),
          toNull(input.skills),
          toNull(input.mode),
          toNull(input.status) || "Saved",
          input.deadline,
          toNull(input.location),
          input.progress,
          internshipId,
          uid,
        ]
      );
      if (result.affectedRows === 0) {
        return json(req, res, 404, { error: "Internship not found." });
      }
      const internships = await fetchInternships(uid);
      const updated = internships.find((r) => r.id === internshipId) || null;
      return json(req, res, 200, { internship: updated, ok: true });
    }

    if (internshipMatch && req.method === "DELETE") {
      const internshipId = Number(internshipMatch[1]);
      const [result] = await pool.execute(
        "DELETE FROM internships WHERE id = ? AND user_id = ?",
        [internshipId, uid]
      );
      if (result.affectedRows === 0) {
        return json(req, res, 404, { error: "Internship not found." });
      }
      return json(req, res, 200, { ok: true });
    }

    // ---------------- HACKATHONS CRUD ----------------
    if (req.method === "GET" && pathName === "/api/hackathons") {
      const hackathons = await fetchHackathons(uid);
      return json(req, res, 200, { hackathons });
    }

    if (req.method === "POST" && pathName === "/api/hackathons") {
      const input = hackathonSchema.parse(await body(req));
      const [result] = await pool.execute(
        `INSERT INTO hackathons
         (user_id, hackathon_name, organization, category, skills_required, participation_mode, status, deadline, location, progress)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          uid,
          input.name,
          toNull(input.organization),
          toNull(input.category),
          toNull(input.skills),
          toNull(input.mode),
          toNull(input.status) || "Saved",
          input.deadline,
          toNull(input.location),
          input.progress,
        ]
      );
      const hackathons = await fetchHackathons(uid);
      const created = hackathons.find((r) => r.id === result.insertId) || null;
      return json(req, res, 201, {
        id: result.insertId,
        hackathon: created,
        ok: true,
      });
    }

    const hackathonMatch = pathName.match(/^\/api\/hackathons\/(\d+)$/);
    if (hackathonMatch && req.method === "PUT") {
      const hackathonId = Number(hackathonMatch[1]);
      const input = hackathonSchema.parse(await body(req));
      const [result] = await pool.execute(
        `UPDATE hackathons SET
           hackathon_name = ?,
           organization = ?,
           category = ?,
           skills_required = ?,
           participation_mode = ?,
           status = ?,
           deadline = ?,
           location = ?,
           progress = ?
         WHERE id = ? AND user_id = ?`,
        [
          input.name,
          toNull(input.organization),
          toNull(input.category),
          toNull(input.skills),
          toNull(input.mode),
          toNull(input.status) || "Saved",
          input.deadline,
          toNull(input.location),
          input.progress,
          hackathonId,
          uid,
        ]
      );
      if (result.affectedRows === 0) {
        return json(req, res, 404, { error: "Hackathon not found." });
      }
      const hackathons = await fetchHackathons(uid);
      const updated = hackathons.find((r) => r.id === hackathonId) || null;
      return json(req, res, 200, { hackathon: updated, ok: true });
    }

    if (hackathonMatch && req.method === "DELETE") {
      const hackathonId = Number(hackathonMatch[1]);
      const [result] = await pool.execute(
        "DELETE FROM hackathons WHERE id = ? AND user_id = ?",
        [hackathonId, uid]
      );
      if (result.affectedRows === 0) {
        return json(req, res, 404, { error: "Hackathon not found." });
      }
      return json(req, res, 200, { ok: true });
    }

    // ---------------- CAREER GOALS CRUD ----------------
    if (req.method === "GET" && pathName === "/api/goals") {
      const goals = await fetchGoals(uid);
      return json(req, res, 200, { goals });
    }

    if (req.method === "POST" && pathName === "/api/goals") {
      const input = goalSchema.parse(await body(req));
      const description = toNull(input.notes) || toNull(input.organization);
      const [result] = await pool.execute(
        `INSERT INTO career_goals
         (user_id, goal_name, description, priority, status, deadline, progress)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          uid,
          input.name,
          description,
          toNull(input.mode) || "Medium",
          toNull(input.status) || "Not Started",
          input.deadline,
          input.progress,
        ]
      );
      const goals = await fetchGoals(uid);
      const created = goals.find((r) => r.id === result.insertId) || null;
      return json(req, res, 201, { id: result.insertId, goal: created, ok: true });
    }

    const goalMatch = pathName.match(/^\/api\/goals\/(\d+)$/);
    if (goalMatch && req.method === "PUT") {
      const goalId = Number(goalMatch[1]);
      const input = goalSchema.parse(await body(req));
      const description = toNull(input.notes) || toNull(input.organization);
      const [result] = await pool.execute(
        `UPDATE career_goals SET
           goal_name = ?,
           description = ?,
           priority = ?,
           status = ?,
           deadline = ?,
           progress = ?
         WHERE id = ? AND user_id = ?`,
        [
          input.name,
          description,
          toNull(input.mode) || "Medium",
          toNull(input.status) || "Not Started",
          input.deadline,
          input.progress,
          goalId,
          uid,
        ]
      );
      if (result.affectedRows === 0) {
        return json(req, res, 404, { error: "Goal not found." });
      }
      const goals = await fetchGoals(uid);
      const updated = goals.find((r) => r.id === goalId) || null;
      return json(req, res, 200, { goal: updated, ok: true });
    }

    if (goalMatch && req.method === "DELETE") {
      const goalId = Number(goalMatch[1]);
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        const [owned] = await conn.execute(
          "SELECT id FROM career_goals WHERE id = ? AND user_id = ?",
          [goalId, uid]
        );
        if (!owned.length) {
          await conn.rollback();
          return json(req, res, 404, { error: "Goal not found." });
        }
        await conn.execute("DELETE FROM milestones WHERE goal_id = ?", [goalId]);
        await conn.execute(
          "DELETE FROM career_goals WHERE id = ? AND user_id = ?",
          [goalId, uid]
        );
        await conn.commit();
        return json(req, res, 200, { ok: true });
      } catch (err) {
        await conn.rollback();
        throw err;
      } finally {
        conn.release();
      }
    }

    // ---------------- MILESTONES CRUD ----------------
    if (req.method === "GET" && pathName === "/api/milestones") {
      const goalIdParam = parsedUrl.searchParams.get("goalId");
      const goalId = goalIdParam ? Number(goalIdParam) : null;
      if (goalIdParam && (!Number.isInteger(goalId) || goalId <= 0)) {
        return json(req, res, 400, { error: "Invalid goalId parameter." });
      }
      const milestones = await fetchMilestones(uid, goalId);
      return json(req, res, 200, { milestones });
    }

    if (req.method === "POST" && pathName === "/api/milestones") {
      const input = milestoneSchema.parse(await body(req));
      const [goalRows] = await pool.execute(
        "SELECT id FROM career_goals WHERE id = ? AND user_id = ?",
        [input.goal_id, uid]
      );
      if (!goalRows.length) {
        return json(req, res, 404, { error: "Parent career goal not found." });
      }
      const [result] = await pool.execute(
        `INSERT INTO milestones (goal_id, milestone_name, status, deadline, progress)
         VALUES (?, ?, ?, ?, ?)`,
        [
          input.goal_id,
          input.name,
          toNull(input.status) || "Not Started",
          input.deadline,
          input.progress,
        ]
      );
      const milestones = await fetchMilestones(uid, input.goal_id);
      const created = milestones.find((m) => m.id === result.insertId) || null;
      return json(req, res, 201, {
        id: result.insertId,
        milestone: created,
        ok: true,
      });
    }

    const milestoneMatch = pathName.match(/^\/api\/milestones\/(\d+)$/);
    if (milestoneMatch && req.method === "PUT") {
      const milestoneId = Number(milestoneMatch[1]);
      const input = milestoneSchema.partial({ goal_id: true }).parse(await body(req));
      const [result] = await pool.execute(
        `UPDATE milestones m
         INNER JOIN career_goals g ON g.id = m.goal_id
         SET m.milestone_name = ?,
             m.status = ?,
             m.deadline = ?,
             m.progress = ?
         WHERE m.id = ? AND g.user_id = ?`,
        [
          input.name,
          toNull(input.status) || "Not Started",
          input.deadline,
          input.progress,
          milestoneId,
          uid,
        ]
      );
      if (result.affectedRows === 0) {
        return json(req, res, 404, { error: "Milestone not found." });
      }
      const milestones = await fetchMilestones(uid);
      const updated = milestones.find((m) => m.id === milestoneId) || null;
      return json(req, res, 200, { milestone: updated, ok: true });
    }

    if (milestoneMatch && req.method === "DELETE") {
      const milestoneId = Number(milestoneMatch[1]);
      const [result] = await pool.execute(
        `DELETE m FROM milestones m
         INNER JOIN career_goals g ON g.id = m.goal_id
         WHERE m.id = ? AND g.user_id = ?`,
        [milestoneId, uid]
      );
      if (result.affectedRows === 0) {
        return json(req, res, 404, { error: "Milestone not found." });
      }
      return json(req, res, 200, { ok: true });
    }

    // ---------------- CALENDAR EVENTS CRUD ----------------
    if (req.method === "GET" && pathName === "/api/calendar") {
      const events = await fetchCalendar(uid);
      return json(req, res, 200, { events });
    }

    if (req.method === "POST" && pathName === "/api/calendar") {
      const input = calendarSchema.parse(await body(req));
      const description =
        toNull(input.notes) ||
        toNull(
          [input.location, input.organization].filter(Boolean).join(" · ")
        );
      const [result] = await pool.execute(
        `INSERT INTO calendar_events
         (user_id, event_name, event_date, event_time, category, description)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          uid,
          input.name,
          input.deadline,
          input.mode,
          toNull(input.category) || "Event",
          description,
        ]
      );
      const events = await fetchCalendar(uid);
      const created = events.find((r) => r.id === result.insertId) || null;
      return json(req, res, 201, {
        id: result.insertId,
        event: created,
        ok: true,
      });
    }

    const calendarMatch = pathName.match(/^\/api\/calendar\/(\d+)$/);
    if (calendarMatch && req.method === "PUT") {
      const eventId = Number(calendarMatch[1]);
      const input = calendarSchema.parse(await body(req));
      const description =
        toNull(input.notes) ||
        toNull(
          [input.location, input.organization].filter(Boolean).join(" · ")
        );
      const [result] = await pool.execute(
        `UPDATE calendar_events SET
           event_name = ?,
           event_date = ?,
           event_time = ?,
           category = ?,
           description = ?
         WHERE id = ? AND user_id = ?`,
        [
          input.name,
          input.deadline,
          input.mode,
          toNull(input.category) || "Event",
          description,
          eventId,
          uid,
        ]
      );
      if (result.affectedRows === 0) {
        return json(req, res, 404, { error: "Calendar event not found." });
      }
      const events = await fetchCalendar(uid);
      const updated = events.find((r) => r.id === eventId) || null;
      return json(req, res, 200, { event: updated, ok: true });
    }

    if (calendarMatch && req.method === "DELETE") {
      const eventId = Number(calendarMatch[1]);
      const [result] = await pool.execute(
        "DELETE FROM calendar_events WHERE id = ? AND user_id = ?",
        [eventId, uid]
      );
      if (result.affectedRows === 0) {
        return json(req, res, 404, { error: "Calendar event not found." });
      }
      return json(req, res, 200, { ok: true });
    }

    // ---------------- WORKSPACE STATE (PREFERENCES / ROADMAP / PROFILE) ----------------
    if (req.method === "GET" && pathName === "/api/state") {
      const [rows] = await pool.execute(
        "SELECT state FROM workspace_states WHERE user_id = ?",
        [uid]
      );
      return json(req, res, 200, { state: rows[0]?.state || {} });
    }

    if (req.method === "PUT" && pathName === "/api/state") {
      const input = stateSchema.parse(await body(req));
      await pool.execute(
        "INSERT INTO workspace_states (user_id, state) VALUES (?, ?) ON DUPLICATE KEY UPDATE state = VALUES(state)",
        [uid, JSON.stringify(input.state)]
      );
      return json(req, res, 200, { ok: true });
    }

    return json(req, res, 404, { error: "Not found." });
  } catch (error) {
    if (error instanceof HttpError) {
      return json(req, res, error.status, { error: error.message });
    }
    if (error?.code === "ER_DUP_ENTRY") {
      return json(req, res, 409, {
        error: "An account with that email already exists.",
      });
    }
    if (error instanceof z.ZodError) {
      return json(req, res, 400, {
        error: error.issues[0]?.message || "Invalid request.",
      });
    }
    if (
      error?.code === "ECONNREFUSED" ||
      error?.code === "PROTOCOL_CONNECTION_LOST" ||
      error?.code === "ER_ACCESS_DENIED_ERROR" ||
      error?.code === "ER_BAD_DB_ERROR"
    ) {
      console.error("Database connection error:", error.code);
      return json(req, res, 503, {
        error: "Database connection unavailable. Verify MySQL Server is running.",
      });
    }
    console.error("API error:", error?.message || error);
    return json(req, res, 500, { error: "Server error." });
  }
});

server.listen(port, () => {
  console.log(`SkillTrack API listening on http://localhost:${port}`);
});
