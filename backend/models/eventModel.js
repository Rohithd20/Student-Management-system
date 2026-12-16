module.exports = require('./crud')('events', ['title', 'category', 'event_date', 'start_time', 'location', 'description'], 'event_date ASC, start_time ASC, id ASC');
