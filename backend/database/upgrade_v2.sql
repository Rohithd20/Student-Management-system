-- Upgrade v2: assignments, attendance, events, activity schedule.
-- Existing installs: run this file once (mysql -u root -p < upgrade_v2.sql).
-- Fresh installs: schema.sql already includes everything here.
USE student_management;

CREATE TABLE IF NOT EXISTS assignments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  subject VARCHAR(100) NOT NULL,
  description TEXT,
  department VARCHAR(80) NULL,               -- NULL = every department
  year_of_study TINYINT UNSIGNED NULL,       -- NULL = every year
  due_date DATE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_assignment_due (due_date)
);

-- A row means "this student completed this assignment". Targets are derived from department/year.
CREATE TABLE IF NOT EXISTS assignment_submissions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  assignment_id INT UNSIGNED NOT NULL,
  student_id INT UNSIGNED NOT NULL,
  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_submission (assignment_id, student_id),
  FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS attendance (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id INT UNSIGNED NOT NULL,
  attendance_date DATE NOT NULL,
  status ENUM('Present','Late','Absent') NOT NULL,
  UNIQUE KEY uq_attendance (student_id, attendance_date),
  INDEX idx_attendance_date (attendance_date),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS events (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(30) NOT NULL DEFAULT 'Other',
  event_date DATE NOT NULL,
  start_time TIME NULL,
  location VARCHAR(120) NULL,
  description TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_event_date (event_date)
);

CREATE TABLE IF NOT EXISTS activities (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  activity_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  location VARCHAR(120) NULL,
  status ENUM('Scheduled','In progress','Done','On hold') NOT NULL DEFAULT 'Scheduled',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_activity_date (activity_date)
);

-- ---------------------------------------------------------------
-- Sample data (dates are relative to the day you run this script).
-- Each block only runs when its table is empty, so re-running is safe.
-- ---------------------------------------------------------------
INSERT INTO assignments (title, subject, description, department, year_of_study, due_date)
SELECT * FROM (
  SELECT 'Branding Visual Identity' AS title, 'Design Thinking' AS subject, 'Create a brand board for a campus club.' AS description, NULL AS department, NULL AS year_of_study, CURDATE() - INTERVAL 6 DAY AS due_date
  UNION ALL SELECT 'Literary Analysis Essay', 'English', 'Compare two short stories in 1500 words.', NULL, NULL, CURDATE() - INTERVAL 2 DAY
  UNION ALL SELECT 'Database Normalisation Worksheet', 'Databases', 'Normalise the given schema to 3NF.', 'Computer Science', NULL, CURDATE() + INTERVAL 1 DAY
  UNION ALL SELECT 'REST API Mini Project', 'Web Technology', 'Build a small CRUD API with Express.', 'Information Technology', NULL, CURDATE() + INTERVAL 3 DAY
  UNION ALL SELECT 'Calculus Challenge', 'Mathematics', 'Problem set 7: integrals and series.', NULL, 1, CURDATE() + INTERVAL 5 DAY
  UNION ALL SELECT 'Lab Report: Heat Transfer', 'Thermodynamics', 'Submit the lab report with graphs.', 'Mechanical Engineering', NULL, CURDATE() + INTERVAL 9 DAY
) seed
WHERE NOT EXISTS (SELECT 1 FROM assignments);

INSERT IGNORE INTO assignment_submissions (assignment_id, student_id)
SELECT a.id, s.id
FROM assignments a
JOIN students s
  ON (a.department IS NULL OR s.department = a.department)
 AND (a.year_of_study IS NULL OR s.year_of_study = a.year_of_study)
WHERE (SELECT COUNT(*) FROM assignment_submissions) = 0
  AND MOD(s.id * 3 + a.id * 5, 10) < CASE
        WHEN a.due_date < CURDATE() THEN 9
        WHEN a.due_date < CURDATE() + INTERVAL 4 DAY THEN 6
        ELSE 3 END;

INSERT INTO attendance (student_id, attendance_date, status)
SELECT s.id, CURDATE() - INTERVAL n.d DAY,
       CASE WHEN MOD(s.id * 7 + n.d * 3, 11) = 0 THEN 'Absent'
            WHEN MOD(s.id * 5 + n.d, 9) = 0 THEN 'Late'
            ELSE 'Present' END
FROM students s
JOIN (SELECT 0 AS d UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5
      UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9 UNION ALL SELECT 10 UNION ALL SELECT 11
      UNION ALL SELECT 12 UNION ALL SELECT 13) n
WHERE (SELECT COUNT(*) FROM attendance) = 0
  AND DAYOFWEEK(CURDATE() - INTERVAL n.d DAY) NOT IN (1, 7);

INSERT INTO events (title, category, event_date, start_time, location, description)
SELECT * FROM (
  SELECT 'Annual Book Fair' AS title, 'Cultural' AS category, CURDATE() + INTERVAL 4 DAY AS event_date, '10:00:00' AS start_time, 'Central Library Lawn' AS location, 'Books, author talks and a used-book swap.' AS description
  UNION ALL SELECT 'Inter-Department Cricket Cup', 'Sports', CURDATE() + INTERVAL 8 DAY, '08:30:00', 'Main Ground', 'Knockout tournament, teams of 11.'
  UNION ALL SELECT 'Placement Preparation Workshop', 'Workshop', CURDATE() + INTERVAL 12 DAY, '14:00:00', 'Seminar Hall B', 'Resume reviews and mock interviews.'
  UNION ALL SELECT 'Science Exhibition', 'Academic', CURDATE() + INTERVAL 20 DAY, '09:30:00', 'Exhibition Hall', 'Student projects open to visitors.'
) seed
WHERE NOT EXISTS (SELECT 1 FROM events);

INSERT INTO activities (title, activity_date, start_time, end_time, location, status)
SELECT * FROM (
  SELECT 'English Spoken Practice' AS title, CURDATE() AS activity_date, '09:00:00' AS start_time, '10:00:00' AS end_time, 'Room 204' AS location, 'Done' AS status
  UNION ALL SELECT 'Physical Education', CURDATE(), '10:30:00', '11:30:00', 'Sports Complex', 'In progress'
  UNION ALL SELECT 'Lunch and Advisory', CURDATE(), '12:30:00', '13:30:00', 'Cafeteria', 'On hold'
  UNION ALL SELECT 'Lab Session: Databases', CURDATE(), '14:00:00', '16:00:00', 'Computer Lab 2', 'Scheduled'
  UNION ALL SELECT 'Club Meetings', CURDATE() + INTERVAL 1 DAY, '15:00:00', '16:00:00', 'Student Centre', 'Scheduled'
) seed
WHERE NOT EXISTS (SELECT 1 FROM activities);
