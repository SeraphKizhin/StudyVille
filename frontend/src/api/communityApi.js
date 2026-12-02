import axios from 'axios';

const API_URL = 'http://localhost:8080/api/community';

export const createPostLog = (userId, sessionId, contentText, imageFile) => {
  const formData = new FormData();
  formData.append('userId', userId);
  formData.append('sessionId', sessionId);
  if (contentText) formData.append('contentText', contentText);
  if (imageFile) formData.append('image', imageFile);

  return axios.post(`${API_URL}/posts`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const getCommunityFeed = (userId) => {
  return axios.get(`${API_URL}/posts`, { params: { userId } });
};

export const togglePostLike = (postId, userId) => {
  return axios.post(`${API_URL}/posts/${postId}/like`, null, { params: { userId } });
};

export const addPostComment = (postId, userId, commentText) => {
  return axios.post(`${API_URL}/posts/${postId}/comments`, { userId, commentText });
};