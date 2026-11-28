
import api from './api';

import { ApiResponse } from '@/types/api.types';

import {
    User,
    LoginRequest,
    LoginResponse,
    RegisterRequest,
    UpdateProfileRequest,
    ChangePasswordRequest,
} from '@/types/auth.types';

export const authService = {

    async login(data: LoginRequest) {

        const response = await api.post<
            ApiResponse<LoginResponse>
        >('/auth/login', data);

        return response.data.data;
    },

    async register(data: RegisterRequest) {

        const response = await api.post<
            ApiResponse<User>
        >('/auth/register', data);

        return response.data.data;
    },

    async getMe() {

        const response = await api.get<
            ApiResponse<User>
        >('/auth/me');

        return response.data.data;
    },

    async updateProfile(
        data: UpdateProfileRequest
    ) {

        const response = await api.put<
            ApiResponse<User>
        >('/auth/profile', data);

        return response.data.data;
    },

    async changePassword(
        data: ChangePasswordRequest
    ) {

        const response = await api.put(
            '/auth/change-password',
            data
        );

        return response.data;
    },
};
