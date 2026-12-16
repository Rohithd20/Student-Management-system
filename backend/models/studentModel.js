const pool = require('../config/db');

// Whitelist of sortable columns (prevents SQL injection through ORDER BY)
const SORTABLE = ['id', 'student_name', 'register_number', 'email', 'gender', 'department', 'year_of_study', 'created_at'];

async function findAll({ search, department, sortBy, order, page, limit }) {
  const where = [];
  const params = [];
  if (search) {
    where.push('(student_name LIKE ? OR register_number LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }
  if (department) {
    where.push('department = ?');
    params.push(department);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const column = SORTABLE.includes(sortBy) ? sortBy : 'id';
  const direction = String(order).toLowerCase() === 'asc' ? 'ASC' : 'DESC';
  const offset = (page - 1) * limit;

  const [rows] = await pool.query(
    `SELECT * FROM students ${clause} ORDER BY ${column} ${direction} LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM students ${clause}`, params);
  return { rows, total };
}

async function findById(id) {
  const [rows] = await pool.execute('SELECT * FROM students WHERE id = ?', [id]);
  return rows[0] || null;
}

async function create(s) {
  const [result] = await pool.execute(
    `INSERT INTO students (student_name, register_number, email, phone, gender, department, year_of_study, address)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [s.student_name, s.register_number, s.email, s.phone, s.gender, s.department, s.year_of_study, s.address]
  );
  return findById(result.insertId);
}

async function update(id, s) {
  const [result] = await pool.execute(
    `UPDATE students SET student_name=?, register_number=?, email=?, phone=?, gender=?, department=?, year_of_study=?, address=?
     WHERE id=?`,
    [s.student_name, s.register_number, s.email, s.phone, s.gender, s.department, s.year_of_study, s.address, id]
  );
  return result.affectedRows ? findById(id) : null;
}

async function remove(id) {
  const [result] = await pool.execute('DELETE FROM students WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

async function departments() {
  const [rows] = await pool.query('SELECT DISTINCT department FROM students ORDER BY department');
  return rows.map((r) => r.department);
}

async function stats() {
  const [[counts]] = await pool.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(gender='Male'),0) AS male,
            COALESCE(SUM(gender='Female'),0) AS female,
            COALESCE(SUM(gender='Other'),0) AS other,
            COUNT(DISTINCT department) AS departments
     FROM students`
  );
  const [recent] = await pool.query('SELECT * FROM students ORDER BY created_at DESC, id DESC LIMIT 5');
  const [byDepartment] = await pool.query(
    'SELECT department, COUNT(*) AS count FROM students GROUP BY department ORDER BY count DESC'
  );
  return {
    total: Number(counts.total),
    male: Number(counts.male),
    female: Number(counts.female),
    other: Number(counts.other),
    departments: Number(counts.departments),
    recent,
    byDepartment: byDepartment.map((d) => ({ department: d.department, count: Number(d.count) })),
  };
}

module.exports = { findAll, findById, create, update, remove, departments, stats };
