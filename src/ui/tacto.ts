import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

const nativo = Platform.OS !== "web";
export const paso = () => nativo && Haptics.selectionAsync();
export const toque = () => nativo && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
