
export const CONFIG = {
    APP_NAME: process.env.EXPO_PUBLIC_APP_NAME
        || 'Smart Home',

    API_URL: process.env.EXPO_PUBLIC_API_URL
        || '',

    SOCKET_URL: process.env.EXPO_PUBLIC_SOCKET_URL
        || '',

    API_TIMEOUT: 10000,

    APP_VERSION: '1.0.0',
};
