
import api from './api';

export const controlService = {

    async controlDevice(
        deviceId: number,
        value: boolean
    ) {

        const response = await api.post(
            `/devices/${deviceId}/control`,
            { value }
        );

        return response.data.data;
    },

    async changeMode(
        controllerId: number,
        mode: 'AUTO' | 'MANUAL'
    ) {

        const response = await api.post(
            `/controllers/${controllerId}/mode`,
            { mode }
        );

        return response.data.data;
    },
};
