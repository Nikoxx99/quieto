import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import AlarmScheduler, { type AlarmWeekday } from "react-native-alarm-scheduler";
import { type Alarma, avisosPendientes } from "../dominio/alarma";

const DIARIA = "6f1d2c1e-8a54-4b0e-9a51-0c5f7e2b9d01";
const PRUEBA = "6f1d2c1e-8a54-4b0e-9a51-0c5f7e2b9d02";
export const SEGUNDOS_PRUEBA = 15;

const PRESENTACION = {
  alertTitle: "Buenos días",
  stopButtonTitle: "Apagar",
  secondaryButtonTitle: "Empezar",
  stopIntentBehavior: "openApp",
  secondaryButtonBehavior: "openApp",
  soundName: "despertar.caf",
} as const;

const disponible = Platform.OS === "ios";

export async function pedirPermiso(): Promise<boolean> {
  if (!disponible) return true;
  const alarmas = await AlarmScheduler.requestPermissionsAsync();
  await Notifications.requestPermissionsAsync().catch(() => undefined);
  return alarmas.canScheduleExactAlarms;
}

export const abrirAjustes = () => AlarmScheduler.openAlarmSettingsAsync();

/** Deja en el sistema la alarma que hay en el diario. */
export async function programarAlarma(a: Alarma) {
  if (!disponible) return;
  await AlarmScheduler.cancelAlarmAsync(DIARIA).catch(() => false);
  if (!a.dias.length) return;
  await AlarmScheduler.scheduleAlarmAsync({
    id: DIARIA,
    hour: a.hora,
    minute: a.minuto,
    title: PRESENTACION.alertTitle,
    weekdays: a.dias as AlarmWeekday[],
    ios: PRESENTACION,
  });
}

/** Alarma real en unos segundos, para oír el tono con el teléfono bloqueado. */
export async function probarAlarma() {
  if (!disponible) return;
  const cuando = new Date(Date.now() + SEGUNDOS_PRUEBA * 1000);
  await AlarmScheduler.cancelAlarmAsync(PRUEBA).catch(() => false);
  await AlarmScheduler.scheduleAlarmAsync({
    id: PRUEBA,
    hour: cuando.getHours(),
    minute: cuando.getMinutes(),
    timestamp: cuando.getTime(),
    title: PRESENTACION.alertTitle,
    ios: PRESENTACION,
  });
}

/** Si la app se abrió desde la alarma, la da por atendida y responde true. */
export async function atenderAlarma(): Promise<boolean> {
  if (!disponible) return false;
  const aviso = await AlarmScheduler.getPendingNativeAlarmHandoffAsync();
  if (!aviso) return false;
  await AlarmScheduler.clearPendingNativeAlarmHandoffAsync();
  await AlarmScheduler.completeNativeAlarmAsync(aviso.alarmId).catch(() => undefined);
  return Date.now() - aviso.timestamp < 3 * 3_600_000;
}

/** Un aviso por día con alarma en el que todavía no hay práctica. */
export async function programarAvisos(a: Alarma, practicados: string[]) {
  if (!disponible) return;
  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const date of avisosPendientes(a, new Date(), practicados))
    await Notifications.scheduleNotificationAsync({
      content: { title: "Tu luna sigue ahí", body: "Hoy todavía puedes practicar.", sound: "vuelta.wav" },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
    });
}
