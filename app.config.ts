import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "Quieto",
  slug: "quieto",
  scheme: "quieto",
  version: "0.1.0",
  platforms: ["ios", "web"],
  orientation: "portrait",
  userInterfaceStyle: "light",
  icon: "./assets/icono.png",
  ios: {
    bundleIdentifier: "com.nicodelatam.quieto",
    supportsTablet: false,
    infoPlist: { ITSAppUsesNonExemptEncryption: false, CFBundleDevelopmentRegion: "es" },
  },
  web: { bundler: "metro" },
  plugins: [
    "expo-font",
    "expo-sqlite",
    ["expo-splash-screen", { image: "./assets/entrada.png", imageWidth: 160, backgroundColor: "#eef1f6" }],
    ["expo-notifications", { sounds: ["./assets/tonos/vuelta.wav"], enableRemoteNotifications: false }],
    [
      "react-native-alarm-scheduler",
      {
        alarmKitUsageDescription: "Quieto te despierta a la hora que elijas, con su propio tono.",
        iosAlarmSounds: ["./assets/tonos/despertar.caf"],
      },
    ],
    ["react-native-audio-api", { iosBackgroundMode: true, androidForegroundService: false, enableFFmpeg: false }],
  ],
};

export default config;
