const pool = require('../config/db');

// Tiny table helper. Table and column names are hard-coded constants (never user input);
// all values go through placeholders.
module.exports = function crud(table, columns, defaultOrder) {
  const get = async (id) => {
    const [rows] = await pool.execute(`SELECT * FROM ${table} WHERE id = ?`, [id]);
    return rows[0] || null;
  };
  return {
    get,
    async list(where = '', params = [], order = defaultOrder) {
      const [rows] = await pool.query(`SELECT * FROM ${table} ${where} ORDER BY ${order}`, params);
      return rows;
    },
    async create(data) {
      const marks = columns.map(() => '?').join(', ');
      const [r] = await pool.execute(
        `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${marks})`,
        columns.map((c) => data[c] ?? null)
      );
      return get(r.insertId);
    },
    async update(id, data) {
      const sets = columns.map((c) => `${c} = ?`).join(', ');
      const [r] = await pool.execute(`UPDATE ${table} SET ${sets} WHERE id = ?`, [...columns.map((c) => data[c] ?? null), id]);
      return r.affectedRows ? get(id) : null;
    },
    async remove(id) {
      const [r] = await pool.execute(`DELETE FROM ${table} WHERE id = ?`, [id]);
      return r.affectedRows > 0;
    },
  };
};
