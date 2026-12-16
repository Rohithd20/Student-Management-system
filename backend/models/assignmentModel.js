const pool = require('../config/db');
const crud = require('./crud');

const base = crud('assignments', ['title', 'subject', 'description', 'department', 'year_of_study', 'due_date'], 'due_date DESC, id DESC');

// A student is a "target" of an assignment when department / year match (NULL = everyone)
const TARGET = '(a.department IS NULL OR s.department = a.department) AND (a.year_of_study IS NULL OR s.year_of_study = a.year_of_study)';

async function listWithProgress() {
  const [rows] = await pool.query(
    `SELECT a.*,
       (SELECT COUNT(*) FROM students s WHERE ${TARGET}) AS target_count,
       (SELECT COUNT(*) FROM assignment_submissions sb JOIN students s ON s.id = sb.student_id
         WHERE sb.assignment_id = a.id AND ${TARGET}) AS completed_count
     FROM assignments a
     ORDER BY a.due_date DESC, a.id DESC`
  );
  return rows.map((r) => ({ ...r, target_count: Number(r.target_count), completed_count: Number(r.completed_count) }));
}

async function targetStudents(id) {
  const [rows] = await pool.execute(
    `SELECT s.id, s.student_name, s.register_number, s.department, s.year_of_study,
            (sb.id IS NOT NULL) AS completed, sb.submitted_at
     FROM assignments a
     JOIN students s ON ${TARGET}
     LEFT JOIN assignment_submissions sb ON sb.assignment_id = a.id AND sb.student_id = s.id
     WHERE a.id = ?
     ORDER BY s.student_name`,
    [id]
  );
  return rows.map((r) => ({ ...r, completed: Boolean(r.completed) }));
}

// Replace the set of completed students (only students the assignment targets are accepted)
async function setSubmissions(id, studentIds) {
  const targets = await targetStudents(id);
  const allowed = new Set(targets.map((t) => t.id));
  const valid = studentIds.filter((s) => allowed.has(s));

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    if (valid.length) {
      await conn.query('DELETE FROM assignment_submissions WHERE assignment_id = ? AND student_id NOT IN (?)', [id, valid]);
      await conn.query('INSERT IGNORE INTO assignment_submissions (assignment_id, student_id) VALUES ?', [valid.map((s) => [id, s])]);
    } else {
      await conn.query('DELETE FROM assignment_submissions WHERE assignment_id = ?', [id]);
    }
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
  return valid.length;
}

module.exports = { ...base, listWithProgress, targetStudents, setSubmissions };
