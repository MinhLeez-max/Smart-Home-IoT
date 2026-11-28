
import axios from 'axios';

import { CONFIG } from '@/constants/config';

import { storage } from '@/utils/storage';

let accessToken: string | null = null;

let unauthorizedHandler:
    (() => void) | null = null;

// ================= TOKEN =================

export function setAccessToken(
    token: string | null
) {
    accessToken = token;
}

export function setUnauthorizedHandler(
    handler: () => void
) {
    unauthorizedHandler = handler;
}

// ================= AXIOS INSTANCE =================

const api = axios.create({

    baseURL: CONFIG.API_URL,

    timeout: CONFIG.API_TIMEOUT,

    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
});

// ================= REQUEST INTERCEPTOR =================

api.interceptors.request.use(

    (config) => {

        if (accessToken) {

            config.headers.Authorization =
                `Bearer ${accessToken}`;
        }

        return config;
    },

    (error) => Promise.reject(error)
);

// ================= RESPONSE INTERCEPTOR =================

api.interceptors.response.use(

    (response) => response,

    async (error) => {

        const status = error.response?.status;

        const url = error.config?.url || '';

        const isPublicAuth =
            url.includes('/auth/login')
            || url.includes('/auth/register');

        const requestToken =
            error.config?.headers?.Authorization;

        if (
            status === 401
            && !isPublicAuth
            && accessToken
            && requestToken === `Bearer ${accessToken}`
        ) {

            accessToken = null;

            unauthorizedHandler?.();

            try {

                await storage.removeToken();

            } catch (storageError) {

                console.warn(
                    'Cannot remove expired token'
                );
            }
        }

        return Promise.reject(error);
    }
);

export default api;
