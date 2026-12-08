BEGIN;

CREATE TABLE IF NOT EXISTS public.SensorNotificationPreferences (
    UserId integer NOT NULL REFERENCES public.Users (UserId) ON DELETE CASCADE,
    SensorId integer NOT NULL REFERENCES public.Sensors (SensorId) ON DELETE CASCADE,
    PRIMARY KEY (UserId, SensorId)
);

CREATE INDEX IF NOT EXISTS sensor_notification_preferences_sensor_idx
    ON public.SensorNotificationPreferences (SensorId);

CREATE TABLE IF NOT EXISTS public.DeviceNotificationPreferences (
    UserId integer NOT NULL REFERENCES public.Users (UserId) ON DELETE CASCADE,
    DeviceId integer NOT NULL REFERENCES public.Devices (DeviceId) ON DELETE CASCADE,
    PRIMARY KEY (UserId, DeviceId)
);

CREATE INDEX IF NOT EXISTS device_notification_preferences_device_idx
    ON public.DeviceNotificationPreferences (DeviceId);

CREATE TABLE IF NOT EXISTS public.PushDevices (
    Token text PRIMARY KEY,
    UserId integer NOT NULL REFERENCES public.Users (UserId) ON DELETE CASCADE,
    UpdatedAt timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS push_devices_user_idx ON public.PushDevices (UserId);

ALTER TABLE public.SensorNotificationPreferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.DeviceNotificationPreferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.PushDevices ENABLE ROW LEVEL SECURITY;

COMMIT;
