const pool = require('../config/db');

const pct = (done, total) => (total > 0 ? Math.round((done / total) * 1000) / 10 : null);
const ASG_TARGET = '(a.department IS NULL OR a.department = s.department) AND (a.year_of_study IS NULL OR a.year_of_study = s.year_of_study)';

// One row per student with attendance and assignment figures for the date range.
// Attendance counts records in [from, to]; assignments count those DUE in [from, to].
async function studentRows({ from = '1900-01-01', to = '9999-12-31', department } = {}) {
  const params = [from, to, from, to, from, to, from, to];
  let where = '';
  if (department) { where = 'WHERE s.department = ?'; params.push(department); }
  const [rows] = await pool.query(
    `SELECT s.id, s.student_name, s.register_number, s.department, s.year_of_study,
       (SELECT COUNT(*) FROM attendance at WHERE at.student_id = s.id AND at.attendance_date BETWEEN ? AND ?) AS att_total,
       (SELECT COUNT(*) FROM attendance at WHERE at.student_id = s.id AND at.status IN ('Present','Late') AND at.attendance_date BETWEEN ? AND ?) AS att_present,
       (SELECT COUNT(*) FROM assignments a WHERE ${ASG_TARGET} AND a.due_date BETWEEN ? AND ?) AS asg_total,
       (SELECT COUNT(*) FROM assignment_submissions sb JOIN assignments a ON a.id = sb.assignment_id
         WHERE sb.student_id = s.id AND ${ASG_TARGET} AND a.due_date BETWEEN ? AND ?) AS asg_done
     FROM students s ${where}
     ORDER BY s.student_name`,
    params
  );
  return rows.map((r) => {
    const att_total = Number(r.att_total), att_present = Number(r.att_present);
    const asg_total = Number(r.asg_total), asg_done = Number(r.asg_done);
    return {
      id: r.id, student_name: r.student_name, register_number: r.register_number,
      department: r.department, year_of_study: r.year_of_study,
      att_total, att_present, attendance_pct: pct(att_present, att_total),
      asg_total, asg_done, assignment_pct: pct(asg_done, asg_total),
    };
  });
}

function summarise(students) {
  const sum = (key) => students.reduce((n, s) => n + s[key], 0);
  return {
    students: students.length,
    attendance_pct: pct(sum('att_present'), sum('att_total')),
    assignment_pct: pct(sum('asg_done'), sum('asg_total')),
    attendance_records: sum('att_total'),
    assignments_assigned: sum('asg_total'),
  };
}

function byDepartment(students) {
  const map = new Map();
  for (const s of students) {
    if (!map.has(s.department)) map.set(s.department, []);
    map.get(s.department).push(s);
  }
  return [...map.entries()]
    .map(([department, list]) => ({ department, ...summarise(list) }))
    .sort((a, b) => a.department.localeCompare(b.department));
}

// Daily attendance % for [from, to]
async function attendanceTrend(from, to, department) {
  const params = [from, to];
  let join = '';
  if (department) { join = 'JOIN students s ON s.id = at.student_id AND s.department = ?'; params.unshift(department); }
  const [rows] = await pool.query(
    `SELECT at.attendance_date AS date, COUNT(*) AS total, SUM(at.status IN ('Present','Late')) AS present
     FROM attendance at ${join}
     WHERE at.attendance_date BETWEEN ? AND ?
     GROUP BY at.attendance_date ORDER BY at.attendance_date`,
    params
  );
  return rows.map((r) => ({ date: r.date, total: Number(r.total), present: Number(r.present), pct: pct(Number(r.present), Number(r.total)) }));
}

async function studentProfile(student) {
  const [[att]] = await pool.execute(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(status = 'Present'), 0) AS present,
            COALESCE(SUM(status = 'Late'), 0) AS late,
            COALESCE(SUM(status = 'Absent'), 0) AS absent
     FROM attendance WHERE student_id = ?`, [student.id]);
  const [recent] = await pool.execute(
    'SELECT attendance_date AS date, status FROM attendance WHERE student_id = ? ORDER BY attendance_date DESC LIMIT 10', [student.id]);
  const [assignments] = await pool.execute(
    `SELECT a.id, a.title, a.subject, a.due_date, (sb.id IS NOT NULL) AS completed
     FROM assignments a
     LEFT JOIN assignment_submissions sb ON sb.assignment_id = a.id AND sb.student_id = ?
     WHERE (a.department IS NULL OR a.department = ?) AND (a.year_of_study IS NULL OR a.year_of_study = ?)
     ORDER BY a.due_date DESC`,
    [student.id, student.department, student.year_of_study]);

  const total = Number(att.total), present = Number(att.present), late = Number(att.late);
  const list = assignments.map((a) => ({ ...a, completed: Boolean(a.completed) }));
  const done = list.filter((a) => a.completed).length;
  return {
    attendance: { total, present, late, absent: Number(att.absent), pct: pct(present + late, total) },
    recent_attendance: recent,
    assignments: { total: list.length, completed: done, pct: pct(done, list.length), list },
  };
}

module.exports = { studentRows, summarise, byDepartment, attendanceTrend, studentProfile, pct };
