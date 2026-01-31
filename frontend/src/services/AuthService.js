import api from './api';

const login = async (username, password) => {
    const response = await api.post('/auth/signin', { username, password });
    return response.data;
};

const register = async (userData) => {
    const response = await api.post('/auth/signup', userData);
    return response.data;
};

const forgotPassword = async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
};

const resetPassword = async (token, newPassword) => {
    const response = await api.post('/auth/reset-password', { token, newPassword });
    return response.data;
};

export default { login, register, forgotPassword, resetPassword };
