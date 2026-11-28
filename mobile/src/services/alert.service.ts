
import api from './api';

import {
    ApiResponse,
    PaginatedResponse,
} from '@/types/api.types';

import {
    Alert,
    AlertSeverity,
    AlertSummaryResponse,
} from '@/types/smarthome.types';

interface AlertFilters {
    roomId?: number;
    isActive?: boolean;
    isRead?: boolean;
    severity?: AlertSeverity;
    page?: number;
    limit?: number;
}

export const alertService = {

    async getAlerts(filters: AlertFilters = {}) {

        const response = await api.get<
            PaginatedResponse<Alert>
        >('/alerts', {

            params: {
                page: 1,
                limit: 20,
                ...filters,
            },
        });

        return response.data;
    },

    async getSummary() {

        const response = await api.get<
            ApiResponse<AlertSummaryResponse>
        >('/alerts/summary');

        return response.data.data;
    },

    async markAsRead(alertId: number | string) {

        const response = await api.put(
            `/alerts/${alertId}/read`
        );

        return response.data;
    },

    async markAllAsRead() {

        const response = await api.put<
            ApiResponse<{ updated: number }>
        >('/alerts/read-all');

        return response.data.data;
    },
};
