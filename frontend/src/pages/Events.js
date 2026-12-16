import CrudPage from '../components/CrudPage';
import { eventApi } from '../services/academicService';
import { formatDate, formatTime, todayStr } from '../utils/dates';

const CATEGORIES = ['Academic', 'Cultural', 'Sports', 'Workshop', 'Holiday', 'Other'];

const fields = [
  { name: 'title', label: 'Event title', required: true, col: 'col-md-8' },
  { name: 'category', label: 'Category', type: 'select', options: CATEGORIES, required: true, default: 'Academic', col: 'col-md-4' },
  { name: 'event_date', label: 'Date', type: 'date', required: true, col: 'col-md-4' },
  { name: 'start_time', label: 'Start time', type: 'time', col: 'col-md-4' },
  { name: 'location', label: 'Location', col: 'col-md-4' },
  { name: 'description', label: 'Description', type: 'textarea', col: 'col-12' },
];

const columns = [
  { key: 'title', label: 'Event', render: (e) => (<><div className="fw-semibold">{e.title}</div>{e.description && <div className="text-muted small text-truncate-2">{e.description}</div>}</>) },
  { key: 'category', label: 'Category', render: (e) => <span className="pill pill-category">{e.category}</span> },
  { key: 'event_date', label: 'Date', render: (e) => formatDate(e.event_date) },
  { key: 'start_time', label: 'Time', render: (e) => formatTime(e.start_time) || '-' },
  { key: 'location', label: 'Location', render: (e) => e.location || '-' },
];

export default function Events() {
  const today = todayStr();
  const tabs = [
    { key: 'upcoming', label: 'Upcoming', test: (e) => e.event_date >= today },
    { key: 'past', label: 'Past', test: (e) => e.event_date < today },
    { key: 'all', label: 'All', test: () => true },
  ];
  return (
    <CrudPage noun="event" addLabel="Add event" api={eventApi} columns={columns} fields={fields} tabs={tabs}
      rowName={(e) => e.title} emptyText="No events here. Add one so it shows up on the dashboard." />
  );
}
