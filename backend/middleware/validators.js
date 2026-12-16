// Small, dependency-free validators for the academic modules.
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}(:\d{2})?$/;

const isDate = (v) => {
  if (!DATE_RE.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};
const isTime = (v) => TIME_RE.test(v) && Number(v.slice(0, 2)) < 24 && Number(v.slice(3, 5)) < 60;
const withSeconds = (t) => (t.length === 5 ? `${t}:00` : t);
const text = (v) => String(v ?? '').trim();
const optional = (v) => { const t = text(v); return t === '' ? null : t; };

function respond(res, errors) {
  return res.status(400).json({ message: 'Please fix the highlighted fields.', errors });
}

function validateAssignment(req, res, next) {
  const b = req.body || {};
  const errors = {};
  const out = {
    title: text(b.title),
    subject: text(b.subject),
    description: text(b.description),
    department: optional(b.department),
    year_of_study: b.year_of_study === '' || b.year_of_study == null ? null : Number(b.year_of_study),
    due_date: text(b.due_date),
  };
  if (out.title.length < 2 || out.title.length > 150) errors.title = 'Title must be 2-150 characters.';
  if (!out.subject || out.subject.length > 100) errors.subject = 'Subject is required (max 100 characters).';
  if (out.department && out.department.length > 80) errors.department = 'Department is too long.';
  if (out.year_of_study !== null && (!Number.isInteger(out.year_of_study) || out.year_of_study < 1 || out.year_of_study > 6)) errors.year_of_study = 'Year must be 1 to 6.';
  if (!isDate(out.due_date)) errors.due_date = 'Enter a valid due date.';
  if (out.description.length > 2000) errors.description = 'Description is too long.';
  if (Object.keys(errors).length) return respond(res, errors);
  req.body = out;
  next();
}

const EVENT_CATEGORIES = ['Academic', 'Cultural', 'Sports', 'Workshop', 'Holiday', 'Other'];
function validateEvent(req, res, next) {
  const b = req.body || {};
  const errors = {};
  const out = {
    title: text(b.title),
    category: text(b.category) || 'Other',
    event_date: text(b.event_date),
    start_time: optional(b.start_time),
    location: optional(b.location),
    description: text(b.description),
  };
  if (out.title.length < 2 || out.title.length > 150) errors.title = 'Title must be 2-150 characters.';
  if (!EVENT_CATEGORIES.includes(out.category)) errors.category = 'Choose a category.';
  if (!isDate(out.event_date)) errors.event_date = 'Enter a valid event date.';
  if (out.start_time && !isTime(out.start_time)) errors.start_time = 'Enter a valid time.';
  if (out.location && out.location.length > 120) errors.location = 'Location is too long.';
  if (out.description.length > 2000) errors.description = 'Description is too long.';
  if (Object.keys(errors).length) return respond(res, errors);
  if (out.start_time) out.start_time = withSeconds(out.start_time);
  req.body = out;
  next();
}

const ACTIVITY_STATUSES = ['Scheduled', 'In progress', 'Done', 'On hold'];
function validateActivity(req, res, next) {
  const b = req.body || {};
  const errors = {};
  const out = {
    title: text(b.title),
    activity_date: text(b.activity_date),
    start_time: text(b.start_time),
    end_time: text(b.end_time),
    location: optional(b.location),
    status: text(b.status) || 'Scheduled',
  };
  if (out.title.length < 2 || out.title.length > 150) errors.title = 'Title must be 2-150 characters.';
  if (!isDate(out.activity_date)) errors.activity_date = 'Enter a valid date.';
  if (!isTime(out.start_time)) errors.start_time = 'Enter a start time.';
  if (!isTime(out.end_time)) errors.end_time = 'Enter an end time.';
  else if (isTime(out.start_time) && out.end_time <= out.start_time) errors.end_time = 'End time must be after the start time.';
  if (out.location && out.location.length > 120) errors.location = 'Location is too long.';
  if (!ACTIVITY_STATUSES.includes(out.status)) errors.status = 'Choose a status.';
  if (Object.keys(errors).length) return respond(res, errors);
  out.start_time = withSeconds(out.start_time);
  out.end_time = withSeconds(out.end_time);
  req.body = out;
  next();
}

function validateAttendanceBatch(req, res, next) {
  const { date, records } = req.body || {};
  if (!isDate(String(date || ''))) return res.status(400).json({ message: 'Enter a valid attendance date.' });
  if (!Array.isArray(records) || records.length === 0 || records.length > 2000) {
    return res.status(400).json({ message: 'Mark at least one student.' });
  }
  const STATUS = ['Present', 'Late', 'Absent'];
  const clean = [];
  for (const r of records) {
    const id = Number(r && r.student_id);
    if (!Number.isInteger(id) || id < 1 || !STATUS.includes(r.status)) {
      return res.status(400).json({ message: 'Each record needs a student and a status (Present, Late or Absent).' });
    }
    clean.push({ student_id: id, status: r.status });
  }
  req.body = { date, records: clean };
  next();
}

function validateSubmissions(req, res, next) {
  const ids = req.body && req.body.student_ids;
  if (!Array.isArray(ids) || ids.length > 5000 || !ids.every((n) => Number.isInteger(Number(n)) && Number(n) > 0)) {
    return res.status(400).json({ message: 'student_ids must be a list of student IDs.' });
  }
  req.body = { student_ids: [...new Set(ids.map(Number))] };
  next();
}

function validateDateQuery(...names) {
  return (req, res, next) => {
    for (const n of names) {
      const v = req.query[n];
      if (v !== undefined && v !== '' && !isDate(String(v))) {
        return res.status(400).json({ message: `Query parameter "${n}" must be a date in YYYY-MM-DD format.` });
      }
    }
    next();
  };
}

module.exports = {
  EVENT_CATEGORIES, ACTIVITY_STATUSES, isDate,
  validateAssignment, validateEvent, validateActivity,
  validateAttendanceBatch, validateSubmissions, validateDateQuery,
};
