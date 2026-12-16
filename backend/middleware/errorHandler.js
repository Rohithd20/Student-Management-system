function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (err.code === 'ER_DUP_ENTRY') {
    const field = /for key '.*?(register_number|email|username)/.exec(err.sqlMessage || '');
    const name = field ? field[1].replace('_', ' ') : 'value';
    return res.status(409).json({ message: `A record with this ${name} already exists.` });
  }
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ message: 'One of the selected records no longer exists.' });
  }
  console.error(err);
  res.status(err.status || 500).json({ message: err.status ? err.message : 'Something went wrong on the server.' });
}

module.exports = { notFound, errorHandler };
