
import api from './api';

import {
    ApiResponse,
    PaginatedResponse,
} from '@/types/api.types';

import {
    TimeRange,
    SensorInfo,
    SensorReading,
    SensorStatistics,
    StatisticsOverview,
} from '@/types/smarthome.types';

interface SensorHistoryResponse
    extends PaginatedResponse<SensorReading> {

    sensor: SensorInfo;
    range: TimeRange;
    from: string;
    to: string;
}

export const statisticsService = {

    async getOverview() {

        const response = await api.get<
            ApiResponse<StatisticsOverview>
        >('/statistics/overview');

        return response.data.data;
    },

    async getSensorHistory(
        sensorId: number,
        range: TimeRange = '24h',
        page = 1,
        limit = 20
    ) {

        const response = await api.get<
            SensorHistoryResponse
        >(
            `/sensors/${sensorId}/history`,
            {
                params: {
                    range,
                    page,
                    limit,
                },
            }
        );

        return response.data;
    },

    async getSensorStatistics(
        sensorId: number,
        range: TimeRange = '24h'
    ) {

        const response = await api.get<
            SensorStatistics
        >(
            `/sensors/${sensorId}/statistics`,
            {
                params: { range },
            }
        );

        return response.data;
    },
};
