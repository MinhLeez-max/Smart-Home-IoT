
import api from './api';

import {
    PaginatedResponse,
} from '@/types/api.types';

import {
    DeviceLog,
    AccessLog,
    AccessEventType,
    TimeRange,
} from '@/types/smarthome.types';

interface DeviceHistoryFilters {
    deviceId?: number;
    roomId?: number;
    range?: TimeRange;
    page?: number;
    limit?: number;
}

interface AccessHistoryFilters {
    eventType?: AccessEventType;
    range?: TimeRange;
    page?: number;
    limit?: number;
}

export const historyService = {

    async getDeviceHistory(
        filters: DeviceHistoryFilters = {}
    ) {

        const response = await api.get<
            PaginatedResponse<DeviceLog>
        >('/history/devices', {

            params: {
                range: '24h',
                page: 1,
                limit: 20,
                ...filters,
            },
        });

        return response.data;
    },

    async getAccessHistory(
        filters: AccessHistoryFilters = {}
    ) {

        const response = await api.get<
            PaginatedResponse<AccessLog>
        >('/history/access', {

            params: {
                range: '24h',
                page: 1,
                limit: 20,
                ...filters,
            },
        });

        return response.data;
    },
};
