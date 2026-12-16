import {
  AspectRatio,
  CaptionStyle,
  ColorGradePreset,
  MediaAsset,
  MotionPreset,
  ScriptScene,
  VideoLookSettings,
  WordTiming,
} from "./types";

export const DEFAULT_VIDEO_LOOK: VideoLookSettings = {
  brightness: 1.02,
  contrast: 1.06,
  saturation: 1.08,
  vignette: 0.55,
  filmGrain: 0.08,
  letterbox: false,
  fitMode: "cover",
  endCardEnabled: true,
  originalVideoVolume: 0.25,
};

export interface RenderFrameConfig {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  timeSec: number;
  totalDurationSec: number;
  scenes: ScriptScene[];
  mediaElements: (HTMLImageElement | HTMLVideoElement)[];
  mediaTypes: ("image" | "video")[];
  colorGrade: ColorGradePreset;
  captionStyle: CaptionStyle;
  brandName?: string;
  ctaText?: string;
  rtl?: boolean;
  actionIntensity?: number;
  look?: VideoLookSettings;
  wordTimings?: WordTiming[];
}

export function getResolutionForAspect(aspect: AspectRatio, preview = false): {
  width: number;
  height: number;
} {
  if (preview) {
    if (aspect === "9:16") return { width: 540, height: 960 };
    if (aspect === "16:9") return { width: 960, height: 540 };
    return { width: 720, height: 720 };
  }
  if (aspect === "9:16") return { width: 1080, height: 1920 };
  if (aspect === "16:9") return { width: 1920, height: 1080 };
  return { width: 1080, height: 1080 };
}

function buildFilterString(grade: ColorGradePreset, look: VideoLookSettings): string {
  const b = look.brightness.toFixed(2);
  const c = look.contrast.toFixed(2);
  const s = look.saturation.toFixed(2);

  switch (grade) {
    case "luxury-gold":
      return `brightness(${b}) contrast(${(look.contrast * 1.08).toFixed(2)}) saturate(${(
        look.saturation * 1.16
      ).toFixed(2)}) sepia(0.16)`;
    case "cyber-neon":
      return `brightness(${b}) contrast(${(look.contrast * 1.15).toFixed(2)}) saturate(${(
        look.saturation * 1.35
      ).toFixed(2)}) hue-rotate(-8deg)`;
    case "warm-film":
      return `brightness(${b}) contrast(${(look.contrast * 1.05).toFixed(2)}) saturate(${(
        look.saturation * 1.12
      ).toFixed(2)}) sepia(0.22)`;
    case "studio-clean":
      return `brightness(${(look.brightness * 1.04).toFixed(2)}) contrast(${(
        look.contrast * 1.06
      ).toFixed(2)}) saturate(${s})`;
    case "moody-noir":
      return `brightness(${(look.brightness * 0.94).toFixed(2)}) contrast(${(
        look.contrast * 1.24
      ).toFixed(2)}) saturate(${(look.saturation * 0.38).toFixed(2)})`;
    default:
      return `brightness(${b}) contrast(${c}) saturate(${s})`;
  }
}

function getMotionTransform(
  preset: MotionPreset,
  progress: number,
  timeSec: number,
  intensity = 1
): { scale: number; tx: number; ty: number; rot: number } {
  const ease = 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, progress)));
  const amp = intensity;
  switch (preset) {
    case "ken-burns-in":
      return { scale: 1.02 + 0.14 * ease * amp, tx: 0, ty: 0, rot: 0 };
    case "ken-burns-out":
      return { scale: 1.16 - 0.14 * ease * amp, tx: 0, ty: 0, rot: 0 };
    case "pan-left":
      return { scale: 1.14, tx: (0.05 - 0.1 * ease) * amp, ty: 0, rot: 0 };
    case "pan-right":
      return { scale: 1.14, tx: (-0.05 + 0.1 * ease) * amp, ty: 0, rot: 0 };
    case "pulse-action": {
      const beat = Math.abs(Math.sin(timeSec * Math.PI * 2));
      return {
        scale: 1.05 + 0.06 * beat * amp,
        tx: Math.sin(timeSec * 2.1) * 0.015 * amp,
        ty: Math.cos(timeSec * 1.7) * 0.015 * amp,
        rot: Math.sin(timeSec * 1.4) * 0.012 * amp,
      };
    }
    case "orbit-float":
      return {
        scale: 1.1 + 0.04 * Math.sin(progress * Math.PI) * amp,
        tx: Math.cos(progress * Math.PI * 2) * 0.025 * amp,
        ty: Math.sin(progress * Math.PI * 2) * 0.02 * amp,
        rot: Math.sin(progress * Math.PI) * 0.015 * amp,
      };
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawSceneMediaLayer(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  el: HTMLImageElement | HTMLVideoElement,
  scene: ScriptScene,
  progress: number,
  timeSec: number,
  filterStr: string,
  look: VideoLookSettings,
  actionIntensity: number,
  extraScale = 1,
  extraTranslateX = 0,
  alpha = 1
) {
  const naturalW =
    el instanceof HTMLVideoElement ? el.videoWidth || width : el.naturalWidth || width;
  const naturalH =
    el instanceof HTMLVideoElement ? el.videoHeight || height : el.naturalHeight || height;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(extraTranslateX, 0);

  // Blurred atmospheric backdrop
  ctx.save();
  ctx.filter = "blur(28px) brightness(0.42) saturate(1.25)";
  const coverScale = Math.max(width / naturalW, height / naturalH);
  const bgW = naturalW * coverScale;
  const bgH = naturalH * coverScale;
  ctx.drawImage(el, (width - bgW) / 2, (height - bgH) / 2, bgW, bgH);
  ctx.restore();

  // Foreground animated layer
  const motion = getMotionTransform(scene.motionPreset, progress, timeSec, actionIntensity);
  ctx.save();
  ctx.filter = filterStr;
  ctx.translate(width / 2 + motion.tx * width, height / 2 + motion.ty * height);
  ctx.rotate(motion.rot);
  ctx.scale(motion.scale * extraScale, motion.scale * extraScale);

  const fgScale =
    look.fitMode === "contain"
      ? Math.min(width / naturalW, height / naturalH) * 0.92
      : Math.max(width / naturalW, height / naturalH);
  const drawW = naturalW * fgScale;
  const drawH = naturalH * fgScale;
  ctx.drawImage(el, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  ctx.restore();
}

function getActiveWordIndex(
  words: string[],
  scene: ScriptScene,
  timeSec: number,
  wordTimings?: WordTiming[]
): number {
  if (words.length === 0) return -1;
  if (wordTimings && wordTimings.length > 0) {
    // Find word timing matching current playback time
    for (let i = wordTimings.length - 1; i >= 0; i--) {
      if (timeSec >= wordTimings[i].offsetSec) {
        const spokenWord = wordTimings[i].text.toLowerCase();
        const matchIdx = words.findIndex((w) => w.toLowerCase().includes(spokenWord));
        if (matchIdx >= 0) return matchIdx;
      }
    }
  }
  const dur = Math.max(0.2, scene.endSec - scene.startSec);
  const ratio = Math.max(0, Math.min(0.999, (timeSec - scene.startSec) / dur));
  return Math.floor(ratio * words.length);
}

function wrapWordRows(
  ctx: CanvasRenderingContext2D,
  words: string[],
  maxWidth: number
): { word: string; idx: number }[][] {
  const rows: { word: string; idx: number }[][] = [];
  let currentRow: { word: string; idx: number }[] = [];
  let currentWidth = 0;
  const spaceW = ctx.measureText(" ").width;

  words.forEach((word, idx) => {
    const w = ctx.measureText(word).width;
    if (currentRow.length > 0 && currentWidth + spaceW + w > maxWidth) {
      rows.push(currentRow);
      currentRow = [{ word, idx }];
      currentWidth = w;
    } else {
      currentWidth += (currentRow.length > 0 ? spaceW : 0) + w;
      currentRow.push({ word, idx });
    }
  });
  if (currentRow.length > 0) rows.push(currentRow);
  return rows.slice(0, 3);
}

export function renderFrameAtTime(cfg: RenderFrameConfig): void {
  const {
    ctx,
    width,
    height,
    timeSec,
    totalDurationSec,
    scenes,
    mediaElements,
    colorGrade,
    captionStyle,
    brandName,
    ctaText,
    rtl = false,
    actionIntensity = 1,
    look = DEFAULT_VIDEO_LOOK,
    wordTimings,
  } = cfg;

  ctx.save();
  ctx.fillStyle = "#05060a";
  ctx.fillRect(0, 0, width, height);

  const activeIdx = Math.max(
    0,
    scenes.findIndex((s) => timeSec >= s.startSec && timeSec < s.endSec)
  );
  const scene = scenes[activeIdx] ?? scenes[scenes.length - 1];
  const prevScene = activeIdx > 0 ? scenes[activeIdx - 1] : null;

  const sceneDur = scene ? Math.max(0.1, scene.endSec - scene.startSec) : totalDurationSec;
  const sceneElapsed = scene ? Math.max(0, timeSec - scene.startSec) : 0;
  const sceneProgress = sceneElapsed / sceneDur;
  const filterStr = buildFilterString(colorGrade, look);

  const transitionDur = 0.45;
  const inTransition = activeIdx > 0 && sceneElapsed < transitionDur;
  const transT = inTransition ? sceneElapsed / transitionDur : 1;

  // 1. Render visual scenes + transitions
  if (mediaElements.length > 0 && scene) {
    const mediaIdx = (scene.mediaAssetIndex ?? activeIdx) % mediaElements.length;
    const el = mediaElements[mediaIdx];

    if (inTransition && prevScene) {
      const prevMediaIdx = (prevScene.mediaAssetIndex ?? activeIdx - 1) % mediaElements.length;
      const prevEl = mediaElements[prevMediaIdx];
      const transType = scene.transition || "crossfade";

      if (transType === "crossfade" || transType === "gold-flash") {
        drawSceneMediaLayer(ctx, width, height, prevEl, prevScene, 1, timeSec, filterStr, look, actionIntensity, 1, 0, 1 - transT);
        drawSceneMediaLayer(ctx, width, height, el, scene, sceneProgress, timeSec, filterStr, look, actionIntensity, 1, 0, transT);
        if (transType === "gold-flash") {
          const flashAlpha = Math.sin(transT * Math.PI) * 0.55;
          ctx.fillStyle = `rgba(251, 191, 36, ${flashAlpha.toFixed(3)})`;
          ctx.fillRect(0, 0, width, height);
        }
      } else if (transType === "whip-zoom") {
        drawSceneMediaLayer(ctx, width, height, prevEl, prevScene, 1, timeSec, filterStr, look, actionIntensity, 1 + transT * 0.28, 0, 1 - transT);
        drawSceneMediaLayer(ctx, width, height, el, scene, sceneProgress, timeSec, filterStr, look, actionIntensity, 1.25 - transT * 0.25, 0, transT);
      } else if (transType === "slide-left") {
        drawSceneMediaLayer(ctx, width, height, prevEl, prevScene, 1, timeSec, filterStr, look, actionIntensity, 1, -transT * width, 1);
        drawSceneMediaLayer(ctx, width, height, el, scene, sceneProgress, timeSec, filterStr, look, actionIntensity, 1, (1 - transT) * width, 1);
      } else {
        // noir-dip
        const dipAlpha = transT < 0.5 ? 1 - transT * 2 : (transT - 0.5) * 2;
        const targetEl = transT < 0.5 ? prevEl : el;
        const targetScene = transT < 0.5 ? prevScene : scene;
        drawSceneMediaLayer(ctx, width, height, targetEl, targetScene, sceneProgress, timeSec, filterStr, look, actionIntensity, 1, 0, dipAlpha);
      }
    } else {
      drawSceneMediaLayer(ctx, width, height, el, scene, sceneProgress, timeSec, filterStr, look, actionIntensity);
    }
  } else {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "#121024");
    grad.addColorStop(0.5, "#1f1530");
    grad.addColorStop(1, "#080910");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // 2. Anamorphic light flare sweep + floating bokeh
  ctx.save();
  const flareX = ((timeSec * 0.18) % 1.4 - 0.2) * width;
  const flareGrad = ctx.createLinearGradient(flareX - width * 0.15, 0, flareX + width * 0.15, height);
  flareGrad.addColorStop(0, "rgba(255,255,255,0)");
  flareGrad.addColorStop(0.5, "rgba(245, 158, 11, 0.06)");
  flareGrad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = flareGrad;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 8; i++) {
    const px = ((Math.sin(timeSec * 0.35 + i * 1.9) * 0.45 + 0.5) * width) % width;
    const py = ((Math.cos(timeSec * 0.28 + i * 2.3) * 0.45 + 0.5) * height) % height;
    const r = Math.min(width, height) * 0.007 * (0.6 + 0.4 * Math.sin(timeSec * 2 + i));
    ctx.fillStyle = i % 2 === 0 ? "rgba(251, 191, 36, 0.16)" : "rgba(167, 139, 250, 0.14)";
    ctx.beginPath();
    ctx.arc(px, py, Math.max(2, r), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 3. Vignette & Subtle Film Grain
  if (look.vignette > 0) {
    const vig = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.25,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.78
    );
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, `rgba(4,5,10,${(0.82 * look.vignette).toFixed(2)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  }

  if (look.filmGrain > 0.02) {
    ctx.save();
    ctx.fillStyle = `rgba(255,255,255,${(look.filmGrain * 0.12).toFixed(3)})`;
    for (let i = 0; i < 90; i++) {
      const gx = ((Math.sin(i * 78.23 + timeSec * 41) * 43758.5453) % 1 + 1) % 1;
      const gy = ((Math.cos(i * 19.91 + timeSec * 37) * 24634.6345) % 1 + 1) % 1;
      ctx.fillRect(gx * width, gy * height, 2, 2);
    }
    ctx.restore();
  }

  // 4. Optional 2.35:1 Cinema Letterbox Bars
  if (look.letterbox) {
    const barH = Math.round(height * 0.09);
    ctx.fillStyle = "#030407";
    ctx.fillRect(0, 0, width, barH);
    ctx.fillRect(0, height - barH, width, barH);
  }

  // 5. Top progress bar, Brand Badge & Promo Sticker
  const pad = Math.round(width * 0.05);
  const barY = look.letterbox ? Math.round(height * 0.105) : Math.round(height * 0.032);
  const barW = width - pad * 2;
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  drawRoundedRect(ctx, pad, barY, barW, Math.max(4, height * 0.004), 4);
  ctx.fill();

  const ratio = Math.min(1, Math.max(0, timeSec / Math.max(0.1, totalDurationSec)));
  const progGrad = ctx.createLinearGradient(pad, 0, pad + barW, 0);
  progGrad.addColorStop(0, "#f59e0b");
  progGrad.addColorStop(1, "#a855f7");
  ctx.fillStyle = progGrad;
  drawRoundedRect(ctx, pad, barY, Math.max(6, barW * ratio), Math.max(4, height * 0.004), 4);
  ctx.fill();

  const badgeRowY = barY + Math.round(height * 0.022);
  if (brandName?.trim()) {
    ctx.save();
    const fontSize = Math.round(width * 0.028);
    ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;
    const label = brandName.trim().toUpperCase();
    const tw = ctx.measureText(label).width;
    const bw = tw + fontSize * 1.4;
    const bh = fontSize * 1.85;
    ctx.fillStyle = "rgba(10, 12, 20, 0.72)";
    drawRoundedRect(ctx, pad, badgeRowY, bw, bh, bh / 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(245, 158, 11, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#fef3c7";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText(label, pad + fontSize * 0.7, badgeRowY + bh / 2);
    ctx.restore();
  }

  if (scene?.badgeText?.trim()) {
    ctx.save();
    const fontSize = Math.round(width * 0.025);
    ctx.font = `800 ${fontSize}px system-ui, -apple-system, sans-serif`;
    const label = scene.badgeText.trim().toUpperCase();
    const tw = ctx.measureText(label).width;
    const bw = tw + fontSize * 1.3;
    const bh = fontSize * 1.8;
    const bx = width - pad - bw;
    const grad = ctx.createLinearGradient(bx, badgeRowY, bx + bw, badgeRowY + bh);
    grad.addColorStop(0, "#f59e0b");
    grad.addColorStop(1, "#ea580c");
    ctx.fillStyle = grad;
    drawRoundedRect(ctx, bx, badgeRowY, bw, bh, bh / 2);
    ctx.fill();

    ctx.fillStyle = "#09090b";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(label, bx + bw / 2, badgeRowY + bh / 2);
    ctx.restore();
  }

  // Optional Glassmorphic Lower-Third Card
  if (scene?.lowerThirdTitle?.trim()) {
    ctx.save();
    const ltFont = Math.round(width * 0.03);
    ctx.font = `700 ${ltFont}px system-ui, -apple-system, sans-serif`;
    const ltText = scene.lowerThirdTitle.trim();
    const tw = ctx.measureText(ltText).width;
    const lw = Math.min(width * 0.85, tw + ltFont * 2);
    const lh = ltFont * 2.1;
    const lx = pad;
    const ly = height * (width < height ? 0.62 : 0.66);

    ctx.fillStyle = "rgba(8, 10, 18, 0.76)";
    drawRoundedRect(ctx, lx, ly, lw, lh, 12);
    ctx.fill();
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(lx, ly + 4, 5, lh - 8);

    ctx.fillStyle = "#ffffff";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText(ltText, lx + ltFont * 0.9, ly + lh / 2);
    ctx.restore();
  }

  // 6. Karaoke Word-by-Word Highlighted Captions
  const endCardWindow = 2.4;
  const inEndCard =
    look.endCardEnabled && totalDurationSec > 6 && timeSec >= totalDurationSec - endCardWindow;

  if (scene?.caption && !inEndCard) {
    ctx.save();
    const baseFont = Math.round(width * (width < height ? 0.046 : 0.031));
    const fontFamily =
      captionStyle === "luxury-serif"
        ? `600 ${baseFont}px Georgia, "Times New Roman", serif`
        : `800 ${baseFont}px "Noto Sans", "Segoe UI", system-ui, sans-serif`;
    ctx.font = fontFamily;
    ctx.textBaseline = "middle";
    if (rtl) ctx.direction = "rtl";

    const words = scene.caption.trim().split(/\s+/).filter(Boolean);
    const activeWordIdx = getActiveWordIndex(words, scene, timeSec, wordTimings);
    const rows = wrapWordRows(ctx, words, width * 0.82);

    const lineHeight = baseFont * 1.42;
    const totalBlockH = rows.length * lineHeight;
    const captionCenterY = height * (width < height ? 0.78 : 0.82) - (look.letterbox ? height * 0.04 : 0);
    const startY = captionCenterY - totalBlockH / 2 + lineHeight / 2;

    const popT = Math.min(1, sceneElapsed / 0.22);
    const popScale = 0.92 + 0.08 * Math.sin(popT * (Math.PI / 2));
    ctx.translate(width / 2, captionCenterY);
    ctx.scale(popScale, popScale);
    ctx.translate(-width / 2, -captionCenterY);

    if (captionStyle === "clean-bar" || captionStyle === "neon-pill") {
      const rowWidths = rows.map((r) =>
        ctx.measureText(r.map((x) => x.word).join(" ")).width
      );
      const widest = Math.max(...rowWidths, baseFont * 4);
      const boxW = Math.min(width * 0.9, widest + baseFont * 1.4);
      const boxH = totalBlockH + baseFont * 0.85;
      const boxX = (width - boxW) / 2;
      const boxY = captionCenterY - boxH / 2;

      ctx.fillStyle =
        captionStyle === "neon-pill" ? "rgba(15, 10, 35, 0.86)" : "rgba(7, 8, 13, 0.8)";
      drawRoundedRect(ctx, boxX, boxY, boxW, boxH, captionStyle === "neon-pill" ? 24 : 12);
      ctx.fill();

      if (captionStyle === "neon-pill") {
        ctx.strokeStyle = "#a855f7";
        ctx.lineWidth = Math.max(2, width * 0.003);
        ctx.stroke();
      }
    }

    const spaceW = ctx.measureText(" ").width;
    rows.forEach((row, rIdx) => {
      const y = startY + rIdx * lineHeight;
      const ordered = rtl ? [...row].reverse() : row;
      const totalRowW =
        ordered.reduce((acc, item) => acc + ctx.measureText(item.word).width, 0) +
        spaceW * Math.max(0, ordered.length - 1);
      let cursorX = (width - totalRowW) / 2;

      ordered.forEach((item) => {
        const w = ctx.measureText(item.word).width;
        const isSpoken = item.idx === activeWordIdx;

        ctx.textAlign = "left";
        if (captionStyle === "hormozi-pop") {
          if (isSpoken) {
            ctx.fillStyle = "rgba(245, 158, 11, 0.95)";
            drawRoundedRect(ctx, cursorX - 8, y - baseFont * 0.65, w + 16, baseFont * 1.3, 10);
            ctx.fill();
            ctx.fillStyle = "#09090b";
            ctx.fillText(item.word, cursorX, y);
          } else {
            ctx.lineWidth = Math.max(5, baseFont * 0.18);
            ctx.strokeStyle = "#05060a";
            ctx.strokeText(item.word, cursorX, y);
            ctx.fillStyle = "#ffffff";
            ctx.fillText(item.word, cursorX, y);
          }
        } else if (captionStyle === "luxury-serif") {
          ctx.shadowColor = "rgba(0,0,0,0.85)";
          ctx.shadowBlur = 14;
          ctx.fillStyle = isSpoken ? "#fbbf24" : "#fef3c7";
          ctx.fillText(item.word, cursorX, y);
        } else {
          ctx.fillStyle = isSpoken ? "#fbbf24" : "#ffffff";
          ctx.fillText(item.word, cursorX, y);
        }

        cursorX += w + spaceW;
      });
    });

    ctx.restore();
  }

  // 7. Luxury Animated End-Card Overlay (final 2.4s)
  if (inEndCard) {
    const endT = Math.min(1, (timeSec - (totalDurationSec - endCardWindow)) / 0.55);
    ctx.save();
    ctx.fillStyle = `rgba(6, 7, 12, ${(0.84 * endT).toFixed(2)})`;
    ctx.fillRect(0, 0, width, height);

    ctx.globalAlpha = endT;
    const titleFont = Math.round(width * 0.068);
    ctx.font = `700 ${titleFont}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fef3c7";
    ctx.fillText((brandName?.trim() || "VOXREEL STUDIO").toUpperCase(), width / 2, height * 0.44);

    if (ctaText?.trim()) {
      const subFont = Math.round(width * 0.032);
      ctx.font = `600 ${subFont}px system-ui, sans-serif`;
      ctx.fillStyle = "#d4d4d8";
      const ctaLines = ctaText.trim().split(/\s+/);
      const half = Math.ceil(ctaLines.length / 2);
      ctx.fillText(ctaLines.slice(0, half).join(" "), width / 2, height * 0.54);
      if (ctaLines.length > half) {
        ctx.fillText(ctaLines.slice(half).join(" "), width / 2, height * 0.59);
      }
    }
    ctx.restore();
  }

  ctx.restore();
}

export async function loadMediaElements(
  assets: MediaAsset[]
): Promise<(HTMLImageElement | HTMLVideoElement)[]> {
  const results: (HTMLImageElement | HTMLVideoElement)[] = [];
  for (const asset of assets) {
    if (asset.type === "image") {
      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = asset.url;
      });
      results.push(img);
    } else {
      const vid = document.createElement("video");
      vid.src = asset.url;
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.crossOrigin = "anonymous";
      await new Promise<void>((resolve) => {
        vid.onloadeddata = () => resolve();
        vid.onerror = () => resolve();
      });
      results.push(vid);
    }
  }
  return results;
}

export async function exportStudioVideo(params: {
  assets: MediaAsset[];
  scenes: ScriptScene[];
  aspectRatio: AspectRatio;
  totalDurationSec: number;
  colorGrade: ColorGradePreset;
  captionStyle: CaptionStyle;
  brandName?: string;
  ctaText?: string;
  rtl?: boolean;
  actionIntensity?: number;
  look?: VideoLookSettings;
  wordTimings?: WordTiming[];
  voiceBuffer: AudioBuffer | null;
  musicBuffer: AudioBuffer | null;
  onProgress: (percent: number) => void;
}): Promise<{ blob: Blob; mimeType: string; extension: string }> {
  const {
    assets,
    scenes,
    aspectRatio,
    totalDurationSec,
    colorGrade,
    captionStyle,
    brandName,
    ctaText,
    rtl,
    actionIntensity = 1,
    look = DEFAULT_VIDEO_LOOK,
    wordTimings,
    voiceBuffer,
    musicBuffer,
    onProgress,
  } = params;

  const { width, height } = getResolutionForAspect(aspectRatio, false);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");

  const mediaElements = await loadMediaElements(assets);
  const audioCtx = new AudioContext();
  const dest = audioCtx.createMediaStreamDestination();

  for (const el of mediaElements) {
    if (el instanceof HTMLVideoElement) {
      el.currentTime = 0;
      if (look.originalVideoVolume > 0.02) {
        try {
          el.muted = false;
          el.volume = look.originalVideoVolume;
          const vidNode = audioCtx.createMediaElementSource(el);
          vidNode.connect(dest);
        } catch {
          el.muted = true;
        }
      } else {
        el.muted = true;
      }
      await el.play().catch(() => undefined);
    }
  }

  if (voiceBuffer) {
    const voiceSrc = audioCtx.createBufferSource();
    voiceSrc.buffer = voiceBuffer;
    voiceSrc.connect(dest);
    voiceSrc.start(0);
  }
  if (musicBuffer) {
    const musicSrc = audioCtx.createBufferSource();
    musicSrc.buffer = musicBuffer;
    musicSrc.connect(dest);
    musicSrc.start(0);
  }

  const videoStream = canvas.captureStream(30);
  const combinedStream = new MediaStream([
    ...videoStream.getVideoTracks(),
    ...dest.stream.getAudioTracks(),
  ]);

  const preferredMimes = [
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  const mimeType =
    preferredMimes.find((m) => MediaRecorder.isTypeSupported(m)) ?? "video/webm";
  const extension = mimeType.includes("mp4") ? "mp4" : "webm";

  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: 7_500_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const stopPromise = new Promise<{ blob: Blob; mimeType: string; extension: string }>(
    (resolve) => {
      recorder.onstop = () => {
        for (const el of mediaElements) {
          if (el instanceof HTMLVideoElement) el.pause();
        }
        audioCtx.close().catch(() => undefined);
        resolve({
          blob: new Blob(chunks, { type: mimeType }),
          mimeType,
          extension,
        });
      };
    }
  );

  recorder.start(250);
  const startTime = performance.now();

  await new Promise<void>((resolve) => {
    const tick = () => {
      const elapsedSec = (performance.now() - startTime) / 1000;
      if (elapsedSec >= totalDurationSec) {
        onProgress(100);
        resolve();
        return;
      }

      // Sync video playback speed if scene has custom clipSpeed
      const activeScene = scenes.find((s) => elapsedSec >= s.startSec && elapsedSec < s.endSec);
      if (activeScene) {
        const idx = (activeScene.mediaAssetIndex ?? 0) % Math.max(1, mediaElements.length);
        const activeEl = mediaElements[idx];
        if (activeEl instanceof HTMLVideoElement) {
          activeEl.playbackRate = activeScene.clipSpeed ?? 1;
        }
      }

      renderFrameAtTime({
        ctx,
        width,
        height,
        timeSec: elapsedSec,
        totalDurationSec,
        scenes,
        mediaElements,
        mediaTypes: assets.map((a) => a.type),
        colorGrade,
        captionStyle,
        brandName,
        ctaText,
        rtl,
        actionIntensity,
        look,
        wordTimings,
      });

      onProgress(Math.min(99, Math.round((elapsedSec / totalDurationSec) * 100)));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  recorder.stop();
  return stopPromise;
}
