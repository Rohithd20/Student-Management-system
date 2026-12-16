import CrudPage from '../components/CrudPage';
import { activityApi } from '../services/academicService';
import { formatDate, formatTime, todayStr } from '../utils/dates';

const STATUSES = ['Scheduled', 'In progress', 'Done', 'On hold'];
const slug = (s) => s.toLowerCase().replace(/\s+/g, '-');

const fields = [
  { name: 'title', label: 'Activity', required: true, col: 'col-md-8' },
  { name: 'status', label: 'Status', type: 'select', options: STATUSES, required: true, default: 'Scheduled', col: 'col-md-4' },
  { name: 'activity_date', label: 'Date', type: 'date', required: true, col: 'col-md-4' },
  { name: 'start_time', label: 'Start time', type: 'time', required: true, col: 'col-md-4' },
  { name: 'end_time', label: 'End time', type: 'time', required: true, col: 'col-md-4' },
  { name: 'location', label: 'Location', col: 'col-12' },
];

const columns = [
  { key: 'activity_date', label: 'Date', render: (a) => formatDate(a.activity_date) },
  { key: 'time', label: 'Time', render: (a) => `${formatTime(a.start_time)} - ${formatTime(a.end_time)}` },
  { key: 'title', label: 'Activity', render: (a) => <span className="fw-semibold">{a.title}</span> },
  { key: 'location', label: 'Location', render: (a) => a.location || '-' },
  { key: 'status', label: 'Status', render: (a) => <span className={`pill pill-status-${slug(a.status)}`}>{a.status}</span> },
];

export default function Schedule() {
  const today = todayStr();
  const tabs = [
    { key: 'today', label: 'Today', test: (a) => a.activity_date === today },
    { key: 'upcoming', label: 'Upcoming', test: (a) => a.activity_date > today },
    { key: 'past', label: 'Past', test: (a) => a.activity_date < today },
    { key: 'all', label: 'All', test: () => true },
  ];
  return (
    <CrudPage noun="activity" addLabel="Add activity" api={activityApi} columns={columns} fields={fields} tabs={tabs}
      rowName={(a) => a.title} emptyText="Nothing scheduled here. Add an activity to build the day's timetable." />
  );
}
