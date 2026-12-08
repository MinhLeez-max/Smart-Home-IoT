const TOKEN_KEY = 'smarthome_access_token';

export const storage = {
    async saveToken(token: string): Promise<void> {
        window.sessionStorage.setItem(TOKEN_KEY, token);
    },
    async getToken(): Promise<string | null> {
        return window.sessionStorage.getItem(TOKEN_KEY);
    },
    async removeToken(): Promise<void> {
        window.sessionStorage.removeItem(TOKEN_KEY);
    },
};
