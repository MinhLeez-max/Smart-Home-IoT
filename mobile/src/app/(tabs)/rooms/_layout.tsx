
import { Stack } from 'expo-router';

import { COLORS } from '@/constants/theme';

export const unstable_settings = {
    anchor : 'index',
};
export default function RoomsLayout() {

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
            <Stack.Screen name="index" />
            <Stack.Screen name="[id]" />
        </Stack>
    );
}
