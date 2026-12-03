import axios from 'axios';

const API_URL = 'http://localhost:8080/api/profile';

export const getUserProfile = (userId) => {
  return axios.get(`${API_URL}/${userId}`);
};