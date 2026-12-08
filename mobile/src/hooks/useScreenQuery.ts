import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { getErrorMessage } from '@/utils/error';

export function useScreenQuery<T>(load: () => Promise<T>, interval?: number) {
    const [revision, setRevision] = useState(0);
    const [result, setResult] = useState<{
        load: () => Promise<T>;
        revision: number;
        data?: T;
        error?: string;
    }>();

    useFocusEffect(useCallback(() => {
        let active = true;
        let pending = false;
        const fetchData = async () => {
            if (pending) return;
            pending = true;
            try {
                const data = await load();
                if (active) setResult({ load, revision, data });
            } catch (error) {
                if (active) setResult({ load, revision, error: getErrorMessage(error) });
            } finally {
                pending = false;
            }
        };
        void fetchData();
        const timer = interval ? setInterval(fetchData, interval) : undefined;
        return () => {
            active = false;
            clearInterval(timer);
        };
    }, [load, interval, revision]));

    const current = result?.load === load && result.revision === revision ? result : undefined;
    const reload = useCallback(() => setRevision(previous => previous + 1), []);
    return { data: current?.data, error: current?.error, loading: !current, reload };
}
