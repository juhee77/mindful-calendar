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

function triggerDownload(url: string, filename: string): void {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function exportMonthlyPoster(
  opts: ExportPosterOptions
): Promise<ExportPosterResult> {
  if (typeof document === "undefined" || typeof Blob === "undefined") {
    return { ok: false, message: "이 환경에서는 포스터 저장을 지원하지 않아요." };
  }

  const svgBlob = new Blob([opts.svgMarkup], {
    type: "image/svg+xml;charset=utf-8",
  });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("svg load failed"));
      img.src = svgUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("canvas unavailable");
    }
    ctx.drawImage(img, 0, 0, 1080, 1350);
    const pngUrl = canvas.toDataURL("image/png");
    triggerDownload(pngUrl, `${opts.filename}.png`);
    return { ok: true, message: "한 달 마음 포스터(PNG)를 저장했어요" };
  } catch {
    triggerDownload(svgUrl, `${opts.filename}.svg`);
    return { ok: true, message: "한 달 마음 포스터(SVG)를 저장했어요" };
  } finally {
    setTimeout(() => URL.revokeObjectURL(svgUrl), 1000);
  }
}
