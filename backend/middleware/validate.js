const GENDERS = ['Male', 'Female', 'Other'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\-\s()]{7,20}$/;

function validateStudent(req, res, next) {
  const b = req.body || {};
  const errors = {};
  const clean = {
    student_name: String(b.student_name || '').trim(),
    register_number: String(b.register_number || '').trim(),
    email: String(b.email || '').trim().toLowerCase(),
    phone: String(b.phone || '').trim(),
    gender: String(b.gender || '').trim(),
    department: String(b.department || '').trim(),
    year_of_study: Number(b.year_of_study),
    address: String(b.address || '').trim(),
  };

  if (clean.student_name.length < 2 || clean.student_name.length > 100) errors.student_name = 'Name must be 2-100 characters.';
  if (!clean.register_number || clean.register_number.length > 30) errors.register_number = 'Register number is required (max 30 characters).';
  if (!EMAIL_RE.test(clean.email)) errors.email = 'Enter a valid email address.';
  if (!PHONE_RE.test(clean.phone)) errors.phone = 'Enter a valid phone number.';
  if (!GENDERS.includes(clean.gender)) errors.gender = 'Select a gender.';
  if (!clean.department || clean.department.length > 80) errors.department = 'Department is required (max 80 characters).';
  if (!Number.isInteger(clean.year_of_study) || clean.year_of_study < 1 || clean.year_of_study > 6) errors.year_of_study = 'Year of study must be 1 to 6.';
  if (clean.address.length > 500) errors.address = 'Address is too long (max 500 characters).';

  if (Object.keys(errors).length) return res.status(400).json({ message: 'Please fix the highlighted fields.', errors });
  req.body = clean;
  next();
}

function validateId(req, res, next) {
  if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ message: 'Invalid student ID.' });
  next();
}

module.exports = { validateStudent, validateId };
