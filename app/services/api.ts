const API_BASE = 'http://localhost:3000/api';

let authToken: string | null = null;

export const authService = {
    login: async (name: string, email?: string) => {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, email }),
        });
        const data = await response.json();
        if (data.token) {
            authToken = data.token;
        }
        return data;
    },
    getToken: async () => {
        const response = await fetch(`${API_BASE}/auth/token`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
            },
        });
        return await response.json();
    },
};

export const userService = {
    getStatus: async () => {
        const response = await fetch(`${API_BASE}/user/status`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
            },
        });
        return await response.json();
    },
    checkin: async () => {
        const response = await fetch(`${API_BASE}/user/checkin`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
            },
        });
        return await response.json();
    },
    updateSettings: async (settings: { name: string; email: string; enable_notification: number; emergency_contact_email: string }) => {
        const response = await fetch(`${API_BASE}/user/settings`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(settings),
        });
        return await response.json();
    },
    deleteAccount: async () => {
        const response = await fetch(`${API_BASE}/user/delete`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
            },
        });
        return await response.json();
    },
};

export const setAuthToken = (token: string) => {
    authToken = token;
};

export const getAuthToken = () => {
    return authToken;
};
