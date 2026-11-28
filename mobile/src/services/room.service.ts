
import api from './api';

import {
    ApiResponse,
    ApiListResponse,
} from '@/types/api.types';

import {
    Room,
    RoomDetail,
    Device,
    Sensor,
    Controller,
    Dashboard,
} from '@/types/smarthome.types';

export const roomService = {

    async getRooms() {

        const response = await api.get<
            ApiListResponse<Room>
        >('/rooms');

        return response.data.data;
    },

    async getRoomDetail(roomId: number) {

        const response = await api.get<
            ApiResponse<RoomDetail>
        >(`/rooms/${roomId}`);

        return response.data.data;
    },

    async getRoomDevices(roomId: number) {

        const response = await api.get<
            ApiListResponse<Device>
        >(`/rooms/${roomId}/devices`);

        return response.data.data;
    },

    async getRoomSensors(roomId: number) {

        const response = await api.get<
            ApiListResponse<Sensor>
        >(`/rooms/${roomId}/sensors`);

        return response.data.data;
    },

    async getControllers() {

        const response = await api.get<
            ApiListResponse<Controller>
        >('/controllers');

        return response.data.data;
    },

    async getDashboard() {

        const response = await api.get<
            ApiResponse<Dashboard>
        >('/dashboard');

        return response.data.data;
    },
};
