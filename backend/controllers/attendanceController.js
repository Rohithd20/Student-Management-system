const Attendance = require('../models/attendanceModel');

exports.forDate = async (req, res, next) => {
  try {
    const date = req.query.date;
    if (!date) return res.status(400).json({ message: 'The "date" query parameter is required (YYYY-MM-DD).' });
    const rows = await Attendance.forDate(date, String(req.query.department || '').trim());
    const marked = rows.filter((r) => r.status);
    const present = marked.filter((r) => r.status !== 'Absent').length;
    res.json({
      data: rows,
      summary: {
        total: rows.length,
        marked: marked.length,
        present: rows.filter((r) => r.status === 'Present').length,
        late: rows.filter((r) => r.status === 'Late').length,
        absent: rows.filter((r) => r.status === 'Absent').length,
        pct: marked.length ? Math.round((present / marked.length) * 1000) / 10 : null,
      },
    });
  } catch (e) { next(e); }
};

exports.save = async (req, res, next) => {
  try {
    await Attendance.saveBatch(req.body.date, req.body.records);
    res.json({ message: `Attendance saved for ${req.body.records.length} student${req.body.records.length === 1 ? '' : 's'}.` });
  } catch (e) { next(e); }
};
