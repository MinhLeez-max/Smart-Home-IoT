
import { Stack } from 'expo-router';

import { COLORS } from '@/constants/theme';
export const unstable_settings = {
    anchor: 'login',
};

export default function AuthLayout() {

    return (
        <Stack
            screenOptions={{
                headerShown: false,
                animation: 'slide_from_right',
                contentStyle: {
                    backgroundColor: COLORS.background,
                },
            }}
        >
            <Stack.Screen name="login" />
            <Stack.Screen name="register" />
        </Stack>
    );
}
