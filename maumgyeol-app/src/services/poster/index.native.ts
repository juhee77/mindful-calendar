import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { Share } from "react-native";

export interface ExportPosterOptions {
  readonly svgMarkup: string;
  readonly filename: string;
  readonly summaryText: string;
  readonly capturePngBase64?: () => Promise<string | null>;
}

export interface ExportPosterResult {
  readonly ok: boolean;
  readonly message: string;
}

export async function exportMonthlyPoster(
  opts: ExportPosterOptions
): Promise<ExportPosterResult> {
  try {
    const canShare = await Sharing.isAvailableAsync();
    const cacheDir = FileSystem.cacheDirectory;

    if (canShare && cacheDir) {
      if (opts.capturePngBase64) {
        const base64 = await opts.capturePngBase64();
        if (base64) {
          const uri = `${cacheDir}${opts.filename}.png`;
          await FileSystem.writeAsStringAsync(uri, base64, {
            encoding: FileSystem.EncodingType.Base64,
          });
          await Sharing.shareAsync(uri, {
            mimeType: "image/png",
            dialogTitle: "한 달 마음 포스터 공유",
            UTI: "public.png",
          });
          return { ok: true, message: "한 달 마음 포스터를 공유했어요" };
        }
      }

      const svgUri = `${cacheDir}${opts.filename}.svg`;
      await FileSystem.writeAsStringAsync(svgUri, opts.svgMarkup, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      await Sharing.shareAsync(svgUri, {
        mimeType: "image/svg+xml",
        dialogTitle: "한 달 마음 포스터 공유",
      });
      return { ok: true, message: "한 달 마음 포스터(SVG)를 공유했어요" };
    }
  } catch {
    // Fall back to plain text share below
  }

  try {
    await Share.share({
      message: opts.summaryText,
      title: "마음결 월간 기록",
    });
    return { ok: true, message: "월간 마음 요약을 공유했어요" };
  } catch {
    return { ok: false, message: "공유 창을 열지 못했어요. 다시 시도해 주세요" };
  }
}
