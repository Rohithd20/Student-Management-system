import api from './api';

export const getStudents = (params) => api.get('/students', { params }).then((r) => r.data);
export const getStats = () => api.get('/students/stats').then((r) => r.data);
export const getDepartments = () => api.get('/students/departments').then((r) => r.data.departments);
export const createStudent = (student) => api.post('/students', student).then((r) => r.data);
export const updateStudent = (id, student) => api.put(`/students/${id}`, student).then((r) => r.data);
export const deleteStudent = (id) => api.delete(`/students/${id}`).then((r) => r.data);
