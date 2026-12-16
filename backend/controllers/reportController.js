const Report = require('../models/reportModel');
const Assignment = require('../models/assignmentModel');
const Event = require('../models/eventModel');
const Activity = require('../models/activityModel');

const dayShift = (dateStr, days) => {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
const utcToday = () => new Date().toISOString().slice(0, 10);

// GET /api/reports/overview?from=&to=&department=
exports.overview = async (req, res, next) => {
  try {
    const from = req.query.from || undefined;
    const to = req.query.to || undefined;
    const department = String(req.query.department || '').trim() || undefined;

    const students = await Report.studentRows({ from, to, department });
    const trendTo = to || utcToday();
    const trendFrom = from && from > dayShift(trendTo, -29) ? from : dayShift(trendTo, -29);

    res.json({
      range: { from: from || null, to: to || null },
      summary: Report.summarise(students),
      departments: Report.byDepartment(students),
      students,
      trend: await Report.attendanceTrend(trendFrom, trendTo, department),
    });
  } catch (e) { next(e); }
};

// GET /api/reports/students.csv?from=&to=&department=
const csvCell = (v) => {
  let s = v === null || v === undefined ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // stop spreadsheet formula injection
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

exports.studentsCsv = async (req, res, next) => {
  try {
    const students = await Report.studentRows({
      from: req.query.from || undefined,
      to: req.query.to || undefined,
      department: String(req.query.department || '').trim() || undefined,
    });
    const header = ['Register Number', 'Student Name', 'Department', 'Year', 'Days Recorded', 'Days Present', 'Attendance %', 'Assignments Assigned', 'Assignments Completed', 'Assignment %'];
    const lines = [header.join(',')].concat(students.map((s) => [
      s.register_number, s.student_name, s.department, s.year_of_study,
      s.att_total, s.att_present, s.attendance_pct ?? '',
      s.asg_total, s.asg_done, s.assignment_pct ?? '',
    ].map(csvCell).join(',')));

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="student-report.csv"');
    res.send(`\uFEFF${lines.join('\r\n')}`);
  } catch (e) { next(e); }
};

// GET /api/dashboard/overview?today=YYYY-MM-DD  (client sends its local date)
exports.dashboard = async (req, res, next) => {
  try {
    const today = req.query.today || utcToday();
    const weekEnd = dayShift(today, 7);

    const assignments = await Assignment.listWithProgress();
    const target = assignments.reduce((n, a) => n + a.target_count, 0);
    const done = assignments.reduce((n, a) => n + a.completed_count, 0);
    const current = assignments
      .filter((a) => a.due_date >= today)
      .sort((a, b) => (a.due_date < b.due_date ? -1 : 1))
      .slice(0, 5);

    const trend = await Report.attendanceTrend(dayShift(today, -29), today);
    const att = trend.reduce((acc, d) => ({ total: acc.total + d.total, present: acc.present + d.present }), { total: 0, present: 0 });

    const events = (await Event.list('WHERE event_date >= ?', [today])).slice(0, 4);
    const activities = await Activity.list('WHERE activity_date = ?', [today]);

    res.json({
      today,
      attendance_pct: Report.pct(att.present, att.total),
      assignment_pct: Report.pct(done, target),
      due_this_week: assignments.filter((a) => a.due_date >= today && a.due_date <= weekEnd).length,
      overdue: assignments.filter((a) => a.due_date < today && a.completed_count < a.target_count).length,
      current_assignments: current,
      upcoming_events: events,
      todays_activities: activities,
      attendance_trend: trend.filter((d) => d.date >= dayShift(today, -13)),
    });
  } catch (e) { next(e); }
};
