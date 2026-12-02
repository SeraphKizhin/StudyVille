import axios from 'axios';

const API_URL = 'http://localhost:8080/api/focus';

export const getUserSkills = (userId) => {
  return axios.get(`${API_URL}/skills/${userId}`);
};

export const completeFocusSession = (userId, skillId, durationMinutes) => {
  return axios.post(`${API_URL}/complete`, { userId, skillId, durationMinutes });
};

export const cancelFocusSession = (userId, skillId, durationMinutes) => {
  return axios.post(`${API_URL}/cancel`, { userId, skillId, durationMinutes });
};