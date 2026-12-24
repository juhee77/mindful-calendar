import { Platform } from "react-native";
import * as LocalAuthentication from "expo-local-authentication";

export interface BiometricResult {
  readonly ok: boolean;
  readonly reason?: string;
}

export async function canUseBiometrics(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    return hasHardware && enrolled;
  } catch {
    return false;
  }
}

export async function authenticateWithBiometrics(
  promptMessage = "마음결 기록을 열기 위해 인증해 주세요"
): Promise<BiometricResult> {
  if (Platform.OS === "web") {
    return { ok: true };
  }
  try {
    const available = await canUseBiometrics();
    if (!available) {
      return { ok: true, reason: "unavailable" };
    }
    const res = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: "취소",
      fallbackLabel: "암호 입력",
    });
    return res.success
      ? { ok: true }
      : { ok: false, reason: res.error ?? "cancelled" };
  } catch {
    return { ok: false, reason: "error" };
  }
}
