import api from './api';

const body = (r) => r.data;
const resource = (path) => ({
  list: (params) => api.get(path, { params }).then((r) => r.data.data),
  create: (payload) => api.post(path, payload).then(body),
  update: (id, payload) => api.put(`${path}/${id}`, payload).then(body),
  remove: (id) => api.delete(`${path}/${id}`).then(body),
});

export const assignmentApi = {
  ...resource('/assignments'),
  getSubmissions: (id) => api.get(`/assignments/${id}/submissions`).then(body),
  saveSubmissions: (id, studentIds) => api.put(`/assignments/${id}/submissions`, { student_ids: studentIds }).then(body),
};
export const eventApi = resource('/events');
export const activityApi = resource('/activities');

export const getAttendance = (date, department) => api.get('/attendance', { params: { date, department } }).then(body);
export const saveAttendance = (date, records) => api.put('/attendance', { date, records }).then(body);

export const getDashboardOverview = (today) => api.get('/dashboard/overview', { params: { today } }).then(body);
export const getReport = (params) => api.get('/reports/overview', { params }).then(body);
export const getStudentProfile = (id) => api.get(`/students/${id}/profile`).then(body);

// The CSV endpoint needs the Authorization header, so fetch it as a blob and save it from memory.
export async function downloadReportCsv(params) {
  const res = await api.get('/reports/students.csv', { params, responseType: 'blob' });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'student-report.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
