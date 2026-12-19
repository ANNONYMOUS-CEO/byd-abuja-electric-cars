"use client";
// Registers the phone for push notifications in the iOS/Android app (Firebase via Capacitor).
export async function registerPush(post: (token: string, platform: string) => Promise<any>) {
  const cap = (window as any).Capacitor;
  if (!cap?.isNativePlatform?.()) return;
  try {
    const { PushNotifications } = await import("@capacitor/push-notifications");
    const perm = await PushNotifications.requestPermissions();
    if (perm.receive !== "granted") return;
    await PushNotifications.createChannel?.({ id: "bookings_urgent", name: "New bookings", importance: 5, sound: "booking_ring", vibration: true, visibility: 1 });
    PushNotifications.addListener("registration", (t) => post(t.value, cap.getPlatform()));
    await PushNotifications.register();
  } catch {}
}
