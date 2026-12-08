
import { create } from 'zustand';
import { isAxiosError } from 'axios';

import { authService } from '@/services/auth.service';
import { notificationService } from '@/services/notifications.service';

import {
    setAccessToken,
    setUnauthorizedHandler,
} from '@/services/api';

import { storage } from '@/utils/storage';

import { getErrorMessage } from '@/utils/error';

import {
    User,
    LoginRequest,
    RegisterRequest,
} from '@/types/auth.types';

interface AuthState {

    user: User | null;

    token: string | null;

    isAuthenticated: boolean;

    isLoading: boolean;

    isInitialized: boolean;

    error: string | null;

    initialize: () => Promise<void>;

    login: (data: LoginRequest) => Promise<boolean>;

    register: (
        data: RegisterRequest
    ) => Promise<boolean>;

    logout: () => Promise<void>;

    refreshProfile: () => Promise<void>;

    clearError: () => void;
}

export const useAuthStore = create<AuthState>(
    (set, get) => ({

        user: null,

        token: null,

        isAuthenticated: false,

        isLoading: false,

        isInitialized: false,

        error: null,

        // ================= INITIALIZE =================

        initialize: async () => {

            if (
                get().isInitialized
                || get().isLoading
            ) return;

            set({
                isLoading: true,
                error: null,
            });

            try {

                const token = await storage.getToken();

                if (!token) {

                    setAccessToken(null);

                    set({
                        user: null,
                        token: null,
                        isAuthenticated: false,
                    });

                    return;
                }

                setAccessToken(token);

                const user = await authService.getMe();

                set({
                    user,
                    token,
                    isAuthenticated: true,
                });

            } catch (error) {

                setAccessToken(null);

                if (
                    isAxiosError(error)
                    && error.response?.status === 401
                ) {

                    try {
                        await storage.removeToken();
                    } catch {
                        console.warn(
                            'Cannot remove invalid token'
                        );
                    }
                }

                set({
                    user: null,
                    token: null,
                    isAuthenticated: false,
                    error: getErrorMessage(error),
                });

            } finally {

                set({
                    isLoading: false,
                    isInitialized: true,
                });
            }
        },

        // ================= LOGIN =================

        login: async (data) => {

            if (get().isLoading) return false;

            set({
                isLoading: true,
                error: null,
            });

            try {

                const result =
                    await authService.login(data);

                await storage.saveToken(
                    result.accessToken
                );

                setAccessToken(
                    result.accessToken
                );

                set({

                    user: result.user,

                    token: result.accessToken,

                    isAuthenticated: true,
                });

                return true;

            } catch (error) {

                set({
                    error: getErrorMessage(error),
                });

                return false;

            } finally {

                set({ isLoading: false });
            }
        },

        // ================= REGISTER =================

        register: async (data) => {

            if (get().isLoading) return false;

            set({
                isLoading: true,
                error: null,
            });

            try {

                await authService.register(data);

                return true;

            } catch (error) {

                set({
                    error: getErrorMessage(error),
                });

                return false;

            } finally {

                set({ isLoading: false });
            }
        },

        // ================= LOGOUT =================

        logout: async () => {

            if (get().isLoading) return;

            set({
                isLoading: true,
                error: null,
            });

            const userId = get().user?.UserId;
            if (userId !== undefined) {
                try {
                    await notificationService.unregisterDevice(userId);
                } catch {
                    console.warn('Cannot unregister push notifications during logout');
                }
            }

            setAccessToken(null);

            try {

                await storage.removeToken();

                set({
                    user: null,
                    token: null,
                    isAuthenticated: false,
                });

            } catch {

                set({
                    user: null,
                    token: null,
                    isAuthenticated: false,
                    error: 'Không thể xóa token đã lưu',
                });

            } finally {

                set({ isLoading: false });
            }
        },

        // ================= REFRESH PROFILE =================

        refreshProfile: async () => {

            try {

                const user =
                    await authService.getMe();

                if (get().isAuthenticated) {
                    set({ user });
                }

            } catch (error) {

                set({
                    error: getErrorMessage(error),
                });
            }
        },

        clearError: () => {

            set({ error: null });
        },
    })
);

// ================= EXPIRED SESSION =================

setUnauthorizedHandler(() => {

    useAuthStore.setState({

        user: null,

        token: null,

        isAuthenticated: false,

        error: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
    });
});
