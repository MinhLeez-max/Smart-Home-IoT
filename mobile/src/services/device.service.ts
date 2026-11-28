
import api from './api';

import {
    ApiResponse,
    ApiListResponse,
} from '@/types/api.types';

import {
    Device,
    DeviceMode,
    ControlResponse,
    ModeResponse,
} from '@/types/smarthome.types';

export const deviceService = {

    async getDevices() {

        const response = await api.get<
            ApiListResponse<Device>
        >('/devices');

        return response.data.data;
    },

    async getDeviceDetail(deviceId: number) {

        const response = await api.get<
            ApiResponse<Device>
        >(`/devices/${deviceId}`);

        return response.data.data;
    },

    async controlDevice(
        deviceId: number,
        value: boolean
    ) {

        const response = await api.post<
            ApiResponse<ControlResponse>
        >(
            `/devices/${deviceId}/control`,
            { value }
        );

        return response.data.data;
    },

    async changeMode(
        controllerId: number,
        mode: DeviceMode
    ) {

        const response = await api.post<
            ApiResponse<ModeResponse>
        >(
            `/controllers/${controllerId}/mode`,
            { mode }
        );

        return response.data.data;
    },
};
