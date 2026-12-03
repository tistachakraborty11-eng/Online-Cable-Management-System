const BASE_URL = process.env.REACT_APP_API_URL || 'https://online-cable-management-system.onrender.com/api';

function getHeaders(token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function apiRequest(url, options = {}) {
  const response = await fetch(`${BASE_URL}${url}`, options);
  const data = await response.json();
  return data;
}

// Auth API
export const authAPI = {
  register: (userData) => apiRequest('/auth/register', { method: 'POST', headers: getHeaders(), body: JSON.stringify(userData) }),
  login: (email, password) => apiRequest('/auth/login', { method: 'POST', headers: getHeaders(), body: JSON.stringify({ email, password }) }),
  getMe: (token) => apiRequest('/auth/me', { headers: getHeaders(token) }),
};

// User API
export const userAPI = {
  getProfile: (token) => apiRequest('/users/profile', { headers: getHeaders(token) }),
  updateProfile: (token, data) => apiRequest('/users/profile', { method: 'PUT', headers: getHeaders(token), body: JSON.stringify(data) }),
  getAllCustomers: (token, search = '') => apiRequest(`/users/admin/customers${search ? `?search=${search}` : ''}`, { headers: getHeaders(token) }),
  addCustomer: (token, data) => apiRequest('/users/admin/customers', { method: 'POST', headers: getHeaders(token), body: JSON.stringify(data) }),
  updateCustomer: (token, id, data) => apiRequest(`/users/admin/customers/${id}`, { method: 'PUT', headers: getHeaders(token), body: JSON.stringify(data) }),
  deleteCustomer: (token, id) => apiRequest(`/users/admin/customers/${id}`, { method: 'DELETE', headers: getHeaders(token) }),
};

// Package API
export const packageAPI = {
  getPackages: () => apiRequest('/packages'),
  getAllPackages: (token) => apiRequest('/packages/all', { headers: getHeaders(token) }),
  addPackage: (token, data) => apiRequest('/packages/admin', { method: 'POST', headers: getHeaders(token), body: JSON.stringify(data) }),
  updatePackage: (token, id, data) => apiRequest(`/packages/admin/${id}`, { method: 'PUT', headers: getHeaders(token), body: JSON.stringify(data) }),
  deletePackage: (token, id) => apiRequest(`/packages/admin/${id}`, { method: 'DELETE', headers: getHeaders(token) }),
};

// Subscription API
export const subscriptionAPI = {
  getMySubscriptions: (token) => apiRequest('/subscriptions/my', { headers: getHeaders(token) }),
  createSubscription: (token, package_id) => apiRequest('/subscriptions', { method: 'POST', headers: getHeaders(token), body: JSON.stringify({ package_id }) }),
  renewSubscription: (token, id) => apiRequest(`/subscriptions/${id}/renew`, { method: 'POST', headers: getHeaders(token) }),
  getAllSubscriptions: (token, params = '') => apiRequest(`/subscriptions/admin/all${params}`, { headers: getHeaders(token) }),
};

// Payment API
export const paymentAPI = {
  simulatePayment: (token, data) => apiRequest('/payments/simulate', { method: 'POST', headers: getHeaders(token), body: JSON.stringify(data) }),
  getHistory: (token) => apiRequest('/payments/history', { headers: getHeaders(token) }),
  getAllPayments: (token, params = '') => apiRequest(`/payments/admin/all${params}`, { headers: getHeaders(token) }),
};

// Complaint API
export const complaintAPI = {
  register: (token, data) => apiRequest('/complaints', { method: 'POST', headers: getHeaders(token), body: JSON.stringify(data) }),
  getMyComplaints: (token) => apiRequest('/complaints/my', { headers: getHeaders(token) }),
  getAllComplaints: (token, params = '') => apiRequest(`/complaints/admin/all${params}`, { headers: getHeaders(token) }),
  updateStatus: (token, id, data) => apiRequest(`/complaints/admin/${id}`, { method: 'PUT', headers: getHeaders(token), body: JSON.stringify(data) }),
};

// Notification API
export const notificationAPI = {
  getAll: (token) => apiRequest('/notifications', { headers: getHeaders(token) }),
  markAllRead: (token) => apiRequest('/notifications/read-all', { method: 'PUT', headers: getHeaders(token) }),
  markRead: (token, id) => apiRequest(`/notifications/${id}/read`, { method: 'PUT', headers: getHeaders(token) }),
  send: (token, data) => apiRequest('/notifications/admin/send', { method: 'POST', headers: getHeaders(token), body: JSON.stringify(data) }),
};

// Dashboard API
export const dashboardAPI = {
  getAdminStats: (token) => apiRequest('/dashboard/admin', { headers: getHeaders(token) }),
  getCustomerDashboard: (token) => apiRequest('/dashboard/customer', { headers: getHeaders(token) }),
  getReports: (token) => apiRequest('/dashboard/admin/reports', { headers: getHeaders(token) }),
};
