const pool = require('../config/db');

async function forDate(date, department) {
  const params = [date];
  let where = '';
  if (department) { where = 'WHERE s.department = ?'; params.push(department); }
  const [rows] = await pool.query(
    `SELECT s.id AS student_id, s.student_name, s.register_number, s.department, at.status
     FROM students s
     LEFT JOIN attendance at ON at.student_id = s.id AND at.attendance_date = ?
     ${where}
     ORDER BY s.student_name`,
    params
  );
  return rows;
}

async function saveBatch(date, records) {
  const [r] = await pool.query(
    'INSERT INTO attendance (student_id, attendance_date, status) VALUES ? ON DUPLICATE KEY UPDATE status = VALUES(status)',
    [records.map((x) => [x.student_id, date, x.status])]
  );
  return r.affectedRows;
}

module.exports = { forDate, saveBatch };
