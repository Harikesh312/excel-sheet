import { create } from 'zustand';
import axios from 'axios';

const useAuthStore = create((set) => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,

    login: async (email, password) => {
        try {
            const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
            set({ user: res.data.user, token: res.data.token });
            localStorage.setItem('user', JSON.stringify(res.data.user));
            localStorage.setItem('token', res.data.token);
            return { success: true };
        } catch (err) {
            return { success: false, message: err.response?.data?.message || 'Login failed' };
        }
    },

    register: async (username, email, password) => {
        try {
            await axios.post('http://localhost:5000/api/auth/register', { username, email, password });
            return { success: true };
        } catch (err) {
            return { success: false, message: err.response?.data?.message || 'Registration failed' };
        }
    },

    googleLogin: async (token) => {
        try {
            const res = await axios.post('http://localhost:5000/api/auth/google', { token });
            set({ user: res.data.user, token: res.data.token });
            localStorage.setItem('user', JSON.stringify(res.data.user));
            localStorage.setItem('token', res.data.token);
            return { success: true };
        } catch (err) {
            return { success: false, message: 'Google Login failed' };
        }
    },

    githubLogin: async (code) => {
        try {
            const res = await axios.post('http://localhost:5000/api/auth/github', { code });
            set({ user: res.data.user, token: res.data.token });
            localStorage.setItem('user', JSON.stringify(res.data.user));
            localStorage.setItem('token', res.data.token);
            return { success: true };
        } catch (err) {
            return { success: false, message: 'GitHub Login failed' };
        }
    },

    logout: () => {
        set({ user: null, token: null });
        localStorage.removeItem('user');
        localStorage.removeItem('token');
    }
}));

export default useAuthStore;
