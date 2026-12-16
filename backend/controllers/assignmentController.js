const Assignment = require('../models/assignmentModel');
const crudController = require('./crudController');

const base = crudController(Assignment, 'Assignment');

exports.update = base.update;
exports.remove = base.remove;
exports.getOne = base.getOne;

exports.create = async (req, res, next) => {
  try {
    const row = await Assignment.create(req.body);
    res.status(201).json({ message: 'Assignment added successfully.', data: row });
  } catch (e) { next(e); }
};

exports.list = async (req, res, next) => {
  try { res.json({ data: await Assignment.listWithProgress() }); } catch (e) { next(e); }
};

exports.getSubmissions = async (req, res, next) => {
  try {
    const assignment = await Assignment.get(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found.' });
    res.json({ assignment, students: await Assignment.targetStudents(req.params.id) });
  } catch (e) { next(e); }
};

exports.saveSubmissions = async (req, res, next) => {
  try {
    const assignment = await Assignment.get(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found.' });
    const count = await Assignment.setSubmissions(Number(req.params.id), req.body.student_ids);
    res.json({ message: `Saved. ${count} student${count === 1 ? '' : 's'} marked as completed.` });
  } catch (e) { next(e); }
};
