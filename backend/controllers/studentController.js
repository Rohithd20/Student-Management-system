const Student = require('../models/studentModel');
const Report = require('../models/reportModel');

exports.list = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const { rows, total } = await Student.findAll({
      search: String(req.query.search || '').trim(),
      department: String(req.query.department || '').trim(),
      sortBy: req.query.sortBy,
      order: req.query.order,
      page,
      limit,
    });
    res.json({ data: rows, total, page, limit, pages: Math.max(Math.ceil(total / limit), 1) });
  } catch (err) { next(err); }
};

exports.stats = async (req, res, next) => {
  try { res.json(await Student.stats()); } catch (err) { next(err); }
};

exports.departments = async (req, res, next) => {
  try { res.json({ departments: await Student.departments() }); } catch (err) { next(err); }
};

exports.getOne = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    res.json({ student });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json({ message: 'Student added successfully.', student });
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const student = await Student.update(req.params.id, req.body);
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    res.json({ message: 'Student updated successfully.', student });
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const deleted = await Student.remove(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Student not found.' });
    res.json({ message: 'Student deleted successfully.' });
  } catch (err) { next(err); }
};

exports.profile = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    res.json({ student, ...(await Report.studentProfile(student)) });
  } catch (err) { next(err); }
};
