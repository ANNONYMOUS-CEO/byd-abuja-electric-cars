import type { CapacitorConfig } from "@capacitor/cli";

// Same approach as CARSTRIMS: the iOS/Android apps load the live web app,
// so one deploy updates web, iPhone and Android together.
const config: CapacitorConfig = {
  appId: "tech.uase.autosuite",
  appName: "AutoSuite Staff",
  webDir: "public",
  server: {
    url: process.env.CAP_SERVER_URL || "https://your-domain.com/ops",
    cleartext: false,
  },
  plugins: {
    PushNotifications: { presentationOptions: ["badge", "sound", "alert"] },
  },
};

export default config;
