import api from '@/lib/axios';

export const authService = {
    login: async (name: string, email?: string) => {
        const response = await api.post('/auth/login', { name, email });
        return response.data;
    },
    getToken: async () => {
        const response = await api.post('/auth/token');
        return response.data;
    },
};

export const userService = {
    getStatus: async () => {
        const response = await api.post('/user/status');
        return response.data;
    },
    checkin: async () => {
        const response = await api.post('/user/checkin');
        return response.data;
    },
    updateSettings: async (settings: { name: string; email: string; enable_notification: number; emergency_contact_email: string }) => {
        const response = await api.post('/user/settings', settings);
        return response.data;
    },
    deleteAccount: async () => {
        const response = await api.post('/user/delete');
        return response.data;
    },
};
