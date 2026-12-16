module.exports = require('./crud')('activities', ['title', 'activity_date', 'start_time', 'end_time', 'location', 'status'], 'activity_date ASC, start_time ASC, id ASC');
