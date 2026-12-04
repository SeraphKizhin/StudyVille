import axios from 'axios';

const API_URL = 'http://localhost:8080/api/world';

export const getUserInventory = (userId) => {
  return axios.get(`${API_URL}/inventory/${userId}`);
};

export const toggleEquipCosmetic = (inventoryId, userId) => {
  return axios.post(`${API_URL}/inventory/${inventoryId}/equip`, null, { params: { userId } });
};

export const getVirtualWorldLogs = (userId) => {
  return axios.get(`${API_URL}/logs/${userId}`);
};

export const generateVirtualWorldLog = (userId, skillName = null) => {
  return axios.post(`${API_URL}/logs/${userId}/generate`, null, {
    params: skillName ? { skillName } : {}
  });
};

