import { buildLocalScriptScenes } from "./languages";
import {
  BusinessCategory,
  CustomBusinessProfile,
  LanguageCode,
  MediaAnalysisResult,
  MediaAsset,
  TargetDuration,
} from "./types";

interface VisualStats {
  keyframes: string[];
  dominantColors: string[];
  lightingMood: string;
  aspectLabel: string;
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function sampleCanvasColors(ctx: CanvasRenderingContext2D, w: number, h: number): {
  colors: string[];
  avgLuminance: number;
  warmth: number;
} {
  const data = ctx.getImageData(0, 0, w, h).data;
  const buckets = new Map<string, { count: number; r: number; g: number; b: number }>();
  let totalLum = 0;
  let totalWarmth = 0;
  let samples = 0;

  // Step through pixels efficiently
  for (let i = 0; i < data.length; i += 16) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    totalLum += lum;
    totalWarmth += r - b;
    samples++;

    // Quantize to 32-step buckets to find dominant palette
    const qr = Math.floor(r / 48) * 48 + 24;
    const qg = Math.floor(g / 48) * 48 + 24;
    const qb = Math.floor(b / 48) * 48 + 24;
    const key = `${qr},${qg},${qb}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.count++;
    } else {
      buckets.set(key, { count: 1, r: qr, g: qg, b: qb });
    }
  }

  const sorted = [...buckets.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 4)
    .map((c) => rgbToHex(c.r, c.g, c.b));

  return {
    colors: sorted.length > 0 ? sorted : ["#f59e0b", "#1e1b4b", "#0f172a"],
    avgLuminance: samples > 0 ? totalLum / samples : 128,
    warmth: samples > 0 ? totalWarmth / samples : 0,
  };
}

export async function extractMediaVisualStats(assets: MediaAsset[]): Promise<VisualStats> {
  if (assets.length === 0) {
    return {
      keyframes: [],
      dominantColors: ["#f59e0b", "#8b5cf6", "#0f172a"],
      lightingMood: "Studio Contrast",
      aspectLabel: "HD Ready",
    };
  }

  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 180;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return {
      keyframes: [],
      dominantColors: ["#f59e0b", "#8b5cf6", "#0f172a"],
      lightingMood: "Studio Balanced",
      aspectLabel: "HD Ready",
    };
  }

  const keyframes: string[] = [];
  let sumLum = 0;
  let sumWarmth = 0;
  let palette: string[] = [];

  const first = assets[0];

  if (first.type === "video") {
    const video = document.createElement("video");
    video.src = first.url;
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = "anonymous";

    await new Promise<void>((resolve) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => resolve();
    });

    const dur = Math.max(1, video.duration || 4);
    const marks = [0.1, 0.35, 0.65, 0.85];

    for (const ratio of marks) {
      await new Promise<void>((resolve) => {
        const onSeeked = () => {
          video.removeEventListener("seeked", onSeeked);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          keyframes.push(canvas.toDataURL("image/jpeg", 0.72));
          const stats = sampleCanvasColors(ctx, canvas.width, canvas.height);
          sumLum += stats.avgLuminance;
          sumWarmth += stats.warmth;
          if (palette.length === 0) palette = stats.colors;
          resolve();
        };
        video.addEventListener("seeked", onSeeked);
        video.currentTime = Math.min(dur - 0.1, dur * ratio);
        setTimeout(() => {
          video.removeEventListener("seeked", onSeeked);
          resolve();
        }, 1200);
      });
    }
  } else {
    // Sample up to 4 uploaded images
    for (const asset of assets.slice(0, 4)) {
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          keyframes.push(canvas.toDataURL("image/jpeg", 0.75));
          const stats = sampleCanvasColors(ctx, canvas.width, canvas.height);
          sumLum += stats.avgLuminance;
          sumWarmth += stats.warmth;
          if (palette.length === 0) palette = stats.colors;
          resolve();
        };
        img.onerror = () => resolve();
        img.src = asset.url;
      });
    }
  }

  const count = Math.max(1, keyframes.length);
  const avgLum = sumLum / count;
  const avgWarm = sumWarmth / count;

  let lightingMood = "Balanced Studio";
  if (avgLum < 80) lightingMood = avgWarm > 8 ? "Moody Warm Luxury" : "Dark Cinematic Noir";
  else if (avgLum > 165) lightingMood = avgWarm > 8 ? "Golden Bright Daylight" : "Crisp Clean High-Key";
  else if (avgWarm > 14) lightingMood = "Warm Editorial Glow";
  else if (avgWarm < -14) lightingMood = "Cool Modern Tech";

  const aspectLabel =
    first.height > first.width
      ? "Vertical Portrait (Reels Ready)"
      : first.width > first.height
      ? "Widescreen Landscape (YouTube Ready)"
      : "Square (Feed Ready)";

  return {
    keyframes,
    dominantColors: palette.length > 0 ? palette : ["#f59e0b", "#8b5cf6", "#0f172a"],
    lightingMood,
    aspectLabel,
  };
}

export async function analyzeMediaWithAI(params: {
  assets: MediaAsset[];
  language: LanguageCode;
  category: BusinessCategory;
  targetDuration: TargetDuration;
  brandName?: string;
  customProfile?: CustomBusinessProfile;
  customGoal?: string;
  geminiApiKey?: string;
}): Promise<MediaAnalysisResult> {
  const {
    assets,
    language,
    category,
    targetDuration,
    brandName,
    customProfile,
    customGoal,
    geminiApiKey,
  } = params;
  const visual = await extractMediaVisualStats(assets);

  // Try server AI analysis if user provided a free Gemini key or server env has one
  if (visual.keyframes.length > 0) {
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          keyframes: visual.keyframes,
          mediaType: assets[0]?.type ?? "image",
          assetCount: assets.length,
          language,
          category,
          targetDuration,
          brandName,
          customProfile,
          customGoal,
          lightingMood: visual.lightingMood,
          dominantColors: visual.dominantColors,
          apiKey: geminiApiKey?.trim() || undefined,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data && data.mode === "gemini-vision" && Array.isArray(data.scenes) && data.scenes.length > 0) {
          return {
            mode: "gemini-vision",
            detectedObjects: data.detectedObjects ?? [],
            dominantColors: visual.dominantColors,
            lightingMood: visual.lightingMood,
            sceneSummary: data.sceneSummary ?? visual.aspectLabel,
            marketingHook: data.marketingHook ?? "",
            cta: data.cta ?? "",
            scenes: data.scenes,
          };
        }
      }
    } catch {
      // Fall back smoothly to local smart engine
    }
  }

  // 100% Free Local Smart Analyzer fallback
  const local = buildLocalScriptScenes(
    language,
    category,
    targetDuration,
    brandName,
    customProfile
  );
  const firstType = assets[0]?.type === "video" ? "Motion Video" : `${assets.length} High-Res Image(s)`;

  return {
    mode: "local-smart",
    detectedObjects: [
      firstType,
      visual.aspectLabel,
      `${visual.lightingMood} Palette`,
      customProfile?.tradeTitle?.trim() || "Brand Spotlight Frame",
    ],
    dominantColors: visual.dominantColors,
    lightingMood: visual.lightingMood,
    sceneSummary: `Analyzed ${firstType} with ${visual.lightingMood} tones. Generated a ${targetDuration}s ${category} marketing storyboard with synchronized captions.`,
    marketingHook: local.hook,
    cta: local.cta,
    scenes: local.scenes,
  };
}
