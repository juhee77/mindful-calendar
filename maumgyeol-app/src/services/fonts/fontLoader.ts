import * as Font from "expo-font";

let gowunLoaded = false;
let gowunLoadPromise: Promise<boolean> | null = null;

export function isGowunBatangLoaded(): boolean {
  return gowunLoaded;
}

export async function loadGowunBatangFonts(): Promise<boolean> {
  if (gowunLoaded) {
    return true;
  }
  if (!gowunLoadPromise) {
    gowunLoadPromise = (async () => {
      try {
        const mod = await import("@expo-google-fonts/gowun-batang");
        await Font.loadAsync({
          GowunBatang_400Regular: mod.GowunBatang_400Regular,
          GowunBatang_700Bold: mod.GowunBatang_700Bold,
        });
        gowunLoaded = true;
        return true;
      } catch {
        gowunLoadPromise = null;
        return false;
      }
    })();
  }
  return gowunLoadPromise;
}
