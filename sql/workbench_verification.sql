-- ============================================================================
-- SkillTrack DBMS Project - MySQL Workbench Verification & Demo Script
-- Database: skilltrack
-- ============================================================================

USE skilltrack;

-- 1. Inspect database tables and row counts
SHOW TABLES;

SELECT 'users' AS table_name, COUNT(*) AS row_count FROM users
UNION ALL
SELECT 'skills', COUNT(*) FROM skills
UNION ALL
SELECT 'internships', COUNT(*) FROM internships
UNION ALL
SELECT 'hackathons', COUNT(*) FROM hackathons
UNION ALL
SELECT 'career_goals', COUNT(*) FROM career_goals
UNION ALL
SELECT 'milestones', COUNT(*) FROM milestones
UNION ALL
SELECT 'calendar_events', COUNT(*) FROM calendar_events
UNION ALL
SELECT 'workspace_states', COUNT(*) FROM workspace_states;

-- 2. Inspect registered users (find your user id/email)
SELECT id, email, display_name, created_at, updated_at
FROM users
ORDER BY created_at DESC;

-- 3. Inspect all module tables joined with user email
SELECT s.id, u.email, s.skill_name, s.category, s.proficiency, s.progress, s.deadline, s.organization, s.location, s.created_at
FROM skills s
JOIN users u ON u.id = s.user_id
ORDER BY s.id DESC;

SELECT i.id, u.email, i.internship_name, i.organization, i.category, i.skills_required, i.work_mode, i.status, i.deadline, i.location, i.progress, i.created_at
FROM internships i
JOIN users u ON u.id = i.user_id
ORDER BY i.id DESC;

SELECT h.id, u.email, h.hackathon_name, h.organization, h.category, h.skills_required, h.participation_mode, h.status, h.deadline, h.location, h.progress, h.created_at
FROM hackathons h
JOIN users u ON u.id = h.user_id
ORDER BY h.id DESC;

SELECT g.id, u.email, g.goal_name, g.description, g.priority, g.status, g.deadline, g.progress, g.created_at
FROM career_goals g
JOIN users u ON u.id = g.user_id
ORDER BY g.id DESC;

SELECT m.id, m.goal_id, g.goal_name, m.milestone_name, m.status, m.deadline, m.progress, m.created_at
FROM milestones m
INNER JOIN career_goals g ON g.id = m.goal_id
ORDER BY m.id DESC;

SELECT c.id, u.email, c.event_name, c.event_date, c.event_time, c.category, c.description, c.created_at
FROM calendar_events c
JOIN users u ON u.id = c.user_id
ORDER BY c.event_date ASC, c.id DESC;

-- ============================================================================
-- 4. LIVE DEMONSTRATION QUERIES (Workbench -> Frontend Synchronization)
--    Set @demo_email to the exact email logged in on the website.
--    Queries below look up primary key `id` so they work even with Safe Updates ON.
-- ============================================================================

SET @demo_email = 'srushtimanjunath059@gmail.com';
SET @demo_user_id = COALESCE(
  (SELECT id FROM users WHERE email = @demo_email LIMIT 1),
  (SELECT id FROM users ORDER BY created_at DESC LIMIT 1)
);
SELECT @demo_user_id AS active_user_id, email FROM users WHERE id = @demo_user_id;

-- DEMO A: Insert a skill in MySQL Workbench (appears on Frontend within ~4 seconds)
-- INSERT INTO skills (user_id, skill_name, category, proficiency, progress, deadline, organization, location)
-- VALUES (@demo_user_id, 'MySQL Workbench Demo', 'Database', 'Intermediate', 75, '2026-12-30', 'Oracle', 'Lab');

-- DEMO B: Update a skill's progress directly in MySQL Workbench (uses primary key id)
-- SET @demo_skill_id = (SELECT id FROM skills WHERE user_id = @demo_user_id AND skill_name = 'MySQL Workbench Demo' ORDER BY id DESC LIMIT 1);
-- UPDATE skills
-- SET proficiency = 'Advanced', progress = 95
-- WHERE id = @demo_skill_id;

-- DEMO C: Delete the demo skill in MySQL Workbench (disappears from Frontend within ~4 seconds)
-- SET @demo_skill_id = (SELECT id FROM skills WHERE user_id = @demo_user_id AND skill_name = 'MySQL Workbench Demo' ORDER BY id DESC LIMIT 1);
-- DELETE FROM skills
-- WHERE id = @demo_skill_id;

-- DEMO D: Insert an internship in MySQL Workbench
-- INSERT INTO internships (user_id, internship_name, organization, category, skills_required, work_mode, status, deadline, location, progress)
-- VALUES (@demo_user_id, 'Backend Database Intern', 'Oracle', 'Technology', 'SQL, Node.js, MySQL', 'Hybrid', 'Applied', '2026-12-25', 'Bengaluru, India', 80);
