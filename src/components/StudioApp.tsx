"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  Eye,
  Film,
  ImagePlus,
  KeyRound,
  Layers,
  Loader2,
  Monitor,
  Palette,
  Pause,
  Play,
  Rocket,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Square,
  Trash2,
  Type,
  UploadCloud,
  Video,
  Volume2,
  Wand2,
} from "lucide-react";
import {
  BUSINESS_CATEGORIES,
  buildLocalScriptScenes,
  LANGUAGES,
  LUXURY_TEMPLATES,
  TONE_PRESETS,
} from "@/lib/languages";
import { analyzeMediaWithAI } from "@/lib/mediaAnalyzer";
import {
  AspectRatio,
  BusinessCategory,
  CaptionStyle,
  ColorGradePreset,
  CustomBusinessProfile,
  LanguageCode,
  LuxuryAgencyTemplate,
  MediaAnalysisResult,
  MediaAsset,
  MusicMood,
  ScriptScene,
  TargetDuration,
  VideoLookSettings,
  VoiceConversionMode,
  VoiceGender,
  VoiceSettings,
  WordTiming,
} from "@/lib/types";
import {
  DEFAULT_VIDEO_LOOK,
  exportStudioVideo,
  getResolutionForAspect,
  loadMediaElements,
  renderFrameAtTime,
} from "@/lib/videoRenderer";
import {
  extractWaveformPeaks,
  generateBackingBeatBuffer,
  generateNeuralSpeechBuffer,
  speakWithWebSpeechFallback,
} from "@/lib/voiceEngine";
import { DeployVercelModal, FreeKeyModal } from "./StudioModals";
import { TimelineEditor } from "./TimelineEditor";
import { UploadWizardModal } from "./UploadWizardModal";
import { VoiceStudioPanel } from "./VoiceStudioPanel";

const DEFAULT_BUSINESS_PROFILE: CustomBusinessProfile = {
  businessName: "",
  tradeTitle: "PEB Steel Sheds, Welding & Electrician Services",
  city: "",
  phoneCta: "",
  keyHighlight: "Heavy-duty quality, certified safety & on-time project delivery",
};

const DEFAULT_VOICE: VoiceSettings = {
  language: "en",
  gender: "girl",
  voiceId: "en-IN-NeerjaExpressiveNeural",
  conversion: "natural",
  tonePreset: "luxury-promo",
  pitchSemitones: 0,
  speed: 1.0,
  warmthDb: 3,
  clarityDb: 4,
  reverbMix: 0.08,
};

const COLOR_GRADES: { id: ColorGradePreset; label: string; swatch: string }[] = [
  { id: "luxury-gold", label: "Luxury Gold", swatch: "from-amber-400 to-yellow-700" },
  { id: "cyber-neon", label: "Cyber Reels", swatch: "from-violet-500 to-cyan-400" },
  { id: "warm-film", label: "Warm Cinema", swatch: "from-orange-400 to-rose-700" },
  { id: "studio-clean", label: "Studio HD", swatch: "from-sky-300 to-indigo-500" },
  { id: "moody-noir", label: "Moody Noir", swatch: "from-zinc-400 to-zinc-900" },
  { id: "natural", label: "Original", swatch: "from-emerald-400 to-teal-700" },
];

const CAPTION_STYLES: { id: CaptionStyle; label: string }[] = [
  { id: "hormozi-pop", label: "Viral Pop" },
  { id: "neon-pill", label: "Neon Pill" },
  { id: "luxury-serif", label: "Luxury Serif" },
  { id: "clean-bar", label: "Cinema Bar" },
];

function rebalanceScenes(rawScenes: ScriptScene[]): { scenes: ScriptScene[]; totalSec: number } {
  let cursor = 0;
  const scenes = rawScenes.map((s, idx) => {
    const dur = Math.max(2, Number((s.endSec - s.startSec).toFixed(1)));
    const startSec = Number(cursor.toFixed(1));
    const endSec = Number((cursor + dur).toFixed(1));
    cursor = endSec;
    return { ...s, id: `scene-${idx + 1}`, startSec, endSec };
  });
  return { scenes, totalSec: Math.max(2, Number(cursor.toFixed(1))) };
}

export function StudioApp() {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [mediaElements, setMediaElements] = useState<(HTMLImageElement | HTMLVideoElement)[]>([]);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("9:16");
  const [targetDuration, setTargetDuration] = useState<number>(60);
  const [category, setCategory] = useState<BusinessCategory>("peb");
  const [brandName, setBrandName] = useState("");
  const [businessProfile, setBusinessProfile] = useState<CustomBusinessProfile>(
    DEFAULT_BUSINESS_PROFILE
  );
  const [colorGrade, setColorGrade] = useState<ColorGradePreset>("luxury-gold");
  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>("hormozi-pop");
  const [actionIntensity, setActionIntensity] = useState<number>(1.0);
  const [musicMood, setMusicMood] = useState<MusicMood>("luxury-ambient");
  const [videoLook, setVideoLook] = useState<VideoLookSettings>(DEFAULT_VIDEO_LOOK);
  const [activeTemplateId, setActiveTemplateId] = useState<string>("peb-industrial");

  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(DEFAULT_VOICE);
  const [analysis, setAnalysis] = useState<MediaAnalysisResult>(() => {
    const initial = buildLocalScriptScenes("en", "peb", 60, "", DEFAULT_BUSINESS_PROFILE);
    return {
      mode: "local-smart",
      detectedObjects: ["Studio Stage Ready", "Upload Video or Images to Analyze"],
      dominantColors: ["#f59e0b", "#8b5cf6", "#0f172a"],
      lightingMood: "Obsidian Studio Glow",
      sceneSummary:
        "Upload a product video or photos to analyze scenes, edit clips on the timeline, synthesize realistic Girl/Boy AI voices, and export 1080p HD reels.",
      marketingHook: initial.hook,
      cta: initial.cta,
      scenes: initial.scenes,
    };
  });

  const [selectedSceneIndex, setSelectedSceneIndex] = useState(0);
  const [voiceBuffer, setVoiceBuffer] = useState<AudioBuffer | null>(null);
  const [wordTimings, setWordTimings] = useState<WordTiming[]>([]);
  const [musicBuffer, setMusicBuffer] = useState<AudioBuffer | null>(null);
  const [customVoiceName, setCustomVoiceName] = useState("");
  const [hasCustomVoice, setHasCustomVoice] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [synthesizingVoice, setSynthesizingVoice] = useState(false);
  const [exportProgress, setExportProgress] = useState<number | null>(null);
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);
  const [exportedExt, setExportedExt] = useState<string>("webm");
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const [leftTab, setLeftTab] = useState<"media" | "look" | "templates">("media");
  const [rightTab, setRightTab] = useState<"analysis" | "voice" | "script">("voice");
  const [mobileTab, setMobileTab] = useState<"preview" | "media" | "voice" | "timeline">("preview");
  const [wizardOpen, setWizardOpen] = useState(false);
  const [deployOpen, setDeployOpen] = useState(false);
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [geminiApiKey, setGeminiApiKey] = useState("");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const playbackAudioCtxRef = useRef<AudioContext | null>(null);
  const activeVoiceSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const activeMusicSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const rafRef = useRef<number | null>(null);

  const waveformPeaks = useMemo(() => extractWaveformPeaks(voiceBuffer, 72), [voiceBuffer]);

  useEffect(() => {
    const saved = window.localStorage.getItem("voxreel_gemini_key");
    if (saved) setGeminiApiKey(saved);
    const savedBiz = window.localStorage.getItem("voxreel_business_profile");
    if (savedBiz) {
      try {
        const parsed = JSON.parse(savedBiz) as CustomBusinessProfile;
        setBusinessProfile(parsed);
        if (parsed.businessName) setBrandName(parsed.businessName);
      } catch {}
    }
  }, []);

  const updateBusinessProfile = (patch: Partial<CustomBusinessProfile>) => {
    setBusinessProfile((prev) => {
      const next = { ...prev, ...patch };
      window.localStorage.setItem("voxreel_business_profile", JSON.stringify(next));
      return next;
    });
  };

  const applyBusinessToScript = (nextCategory?: BusinessCategory, nextDuration?: number) => {
    const cat = nextCategory ?? category;
    const dur = nextDuration ?? targetDuration;
    const rebuilt = buildLocalScriptScenes(
      voiceSettings.language,
      cat,
      dur,
      brandName,
      businessProfile
    );
    setAnalysis((prev) => ({
      ...prev,
      marketingHook: rebuilt.hook,
      cta: rebuilt.cta,
      scenes: rebuilt.scenes,
    }));
    setStatusBanner("Updated script, captions & end-card with your business details!");
  };

  useEffect(() => {
    let active = true;
    if (assets.length === 0) {
      setMediaElements([]);
      return;
    }
    loadMediaElements(assets).then((els) => {
      if (active) setMediaElements(els);
    });
    return () => {
      active = false;
    };
  }, [assets]);

  useEffect(() => {
    let cancelled = false;
    generateBackingBeatBuffer(musicMood, targetDuration).then((buf) => {
      if (!cancelled) setMusicBuffer(buf);
    });
    return () => {
      cancelled = true;
    };
  }, [musicMood, targetDuration]);

  const drawCurrentFrame = useCallback(
    (time: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const { width, height } = getResolutionForAspect(aspectRatio, true);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      renderFrameAtTime({
        ctx,
        width,
        height,
        timeSec: time,
        totalDurationSec: targetDuration,
        scenes: analysis.scenes,
        mediaElements,
        mediaTypes: assets.map((a) => a.type),
        colorGrade,
        captionStyle,
        brandName,
        ctaText: analysis.cta,
        rtl: LANGUAGES[voiceSettings.language].rtl,
        actionIntensity,
        look: videoLook,
        wordTimings,
      });
    },
    [
      aspectRatio,
      targetDuration,
      analysis.scenes,
      analysis.cta,
      mediaElements,
      assets,
      colorGrade,
      captionStyle,
      brandName,
      voiceSettings.language,
      actionIntensity,
      videoLook,
      wordTimings,
    ]
  );

  useEffect(() => {
    if (!isPlaying) {
      drawCurrentFrame(currentTime);
    }
  }, [isPlaying, currentTime, drawCurrentFrame]);

  const stopPlayback = useCallback(() => {
    setIsPlaying(false);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    try {
      activeVoiceSourceRef.current?.stop();
    } catch {}
    try {
      activeMusicSourceRef.current?.stop();
    } catch {}
    activeVoiceSourceRef.current = null;
    activeMusicSourceRef.current = null;
    for (const el of mediaElements) {
      if (el instanceof HTMLVideoElement) el.pause();
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [mediaElements]);

  const togglePlay = async () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }

    const startOffset = currentTime >= targetDuration - 0.2 ? 0 : currentTime;
    setCurrentTime(startOffset);
    setIsPlaying(true);

    for (const el of mediaElements) {
      if (el instanceof HTMLVideoElement) {
        el.currentTime = startOffset % Math.max(1, el.duration || 1);
        el.muted = videoLook.originalVideoVolume <= 0.02;
        el.volume = videoLook.originalVideoVolume;
        el.play().catch(() => undefined);
      }
    }

    try {
      const ctx = playbackAudioCtxRef.current ?? new AudioContext();
      playbackAudioCtxRef.current = ctx;
      if (ctx.state === "suspended") await ctx.resume();

      if (voiceBuffer && startOffset < voiceBuffer.duration) {
        const vSrc = ctx.createBufferSource();
        vSrc.buffer = voiceBuffer;
        vSrc.connect(ctx.destination);
        vSrc.start(0, startOffset);
        activeVoiceSourceRef.current = vSrc;
      } else if (!voiceBuffer && !hasCustomVoice) {
        const scriptText = analysis.scenes.map((s) => s.voiceoverLine).join(" ");
        speakWithWebSpeechFallback(scriptText, voiceSettings);
      }

      if (musicBuffer && startOffset < musicBuffer.duration) {
        const mSrc = ctx.createBufferSource();
        mSrc.buffer = musicBuffer;
        mSrc.connect(ctx.destination);
        mSrc.start(0, startOffset);
        activeMusicSourceRef.current = mSrc;
      }
    } catch {}

    const startPerf = performance.now();
    const tick = () => {
      const elapsed = startOffset + (performance.now() - startPerf) / 1000;
      if (elapsed >= targetDuration) {
        setCurrentTime(targetDuration);
        drawCurrentFrame(targetDuration);
        stopPlayback();
        return;
      }
      const activeScene = analysis.scenes.find((s) => elapsed >= s.startSec && elapsed < s.endSec);
      if (activeScene) {
        const idx = (activeScene.mediaAssetIndex ?? 0) % Math.max(1, mediaElements.length);
        const activeEl = mediaElements[idx];
        if (activeEl instanceof HTMLVideoElement) {
          activeEl.playbackRate = activeScene.clipSpeed ?? 1;
        }
      }
      setCurrentTime(elapsed);
      drawCurrentFrame(elapsed);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => () => stopPlayback(), [stopPlayback]);

  const synthesizeScriptVoice = async (
    scenesToSpeak: ScriptScene[],
    vSettings: VoiceSettings
  ) => {
    setSynthesizingVoice(true);
    setStatusBanner(
      `Synthesizing realistic ${LANGUAGES[vSettings.language].name} ${
        vSettings.conversion === "natural"
          ? vSettings.gender.toUpperCase()
          : vSettings.conversion.toUpperCase()
      } neural voice...`
    );
    try {
      const sceneLines = scenesToSpeak.map((s) => s.voiceoverLine.trim()).filter(Boolean);
      const tempCtx = new AudioContext();
      const { buffer, wordTimings: timings, usedFallbackSpeech } =
        await generateNeuralSpeechBuffer(sceneLines, vSettings, tempCtx);
      await tempCtx.close();

      if (buffer) {
        setVoiceBuffer(buffer);
        setWordTimings(timings);
        setHasCustomVoice(false);
        setStatusBanner("Realistic neural AI voice & karaoke word-timings synced!");
      } else if (usedFallbackSpeech) {
        setVoiceBuffer(null);
        setWordTimings([]);
        setStatusBanner(
          "Neural cloud voice unavailable offline — using browser speech fallback."
        );
      }
    } catch {
      setStatusBanner("Could not synthesize neural audio — check network connection.");
    } finally {
      setSynthesizingVoice(false);
    }
  };

  const applyLuxuryTemplate = (tpl: LuxuryAgencyTemplate) => {
    setActiveTemplateId(tpl.id);
    setCategory(tpl.category);
    setColorGrade(tpl.colorGrade);
    setCaptionStyle(tpl.captionStyle);
    setMusicMood(tpl.musicMood);
    setVideoLook((prev) => ({ ...prev, letterbox: tpl.letterbox }));
    const tone = TONE_PRESETS[tpl.tonePreset];
    setVoiceSettings((prev) => ({
      ...prev,
      tonePreset: tpl.tonePreset,
      speed: tone.speed,
      warmthDb: tone.warmthDb,
      clarityDb: tone.clarityDb,
      reverbMix: tone.reverbMix,
    }));
    setAnalysis((prev) => ({
      ...prev,
      scenes: prev.scenes.map((s, i) => ({
        ...s,
        transition: tpl.transition,
        badgeText: i === 0 ? tpl.badgeText : s.badgeText,
      })),
    }));
    setStatusBanner(`Applied "${tpl.name}" agency template!`);
  };

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    stopPlayback();

    const parsed: MediaAsset[] = [];
    for (const file of Array.from(fileList).slice(0, 8)) {
      const isVideo = file.type.startsWith("video/");
      const isImage = file.type.startsWith("image/");
      if (!isVideo && !isImage) continue;

      const url = URL.createObjectURL(file);
      let width = 1080;
      let height = 1920;
      let durationSec: number | undefined;

      if (isImage) {
        await new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => {
            width = img.naturalWidth;
            height = img.naturalHeight;
            resolve();
          };
          img.onerror = () => resolve();
          img.src = url;
        });
      } else {
        await new Promise<void>((resolve) => {
          const vid = document.createElement("video");
          vid.preload = "metadata";
          vid.onloadedmetadata = () => {
            width = vid.videoWidth || 1080;
            height = vid.videoHeight || 1920;
            durationSec = vid.duration;
            resolve();
          };
          vid.onerror = () => resolve();
          vid.src = url;
        });
      }

      parsed.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type: isVideo ? "video" : "image",
        name: file.name,
        url,
        file,
        width,
        height,
        durationSec,
      });
    }

    if (parsed.length === 0) return;
    setAssets(parsed);
    setCurrentTime(0);
    setExportedUrl(null);
    setWizardOpen(true);
  };

  const handleLoadSampleDemo = async () => {
    stopPlayback();
    const demoCanvas = document.createElement("canvas");
    demoCanvas.width = 1080;
    demoCanvas.height = 1350;
    const dctx = demoCanvas.getContext("2d");
    if (dctx) {
      const bg = dctx.createLinearGradient(0, 0, 1080, 1350);
      bg.addColorStop(0, "#18122b");
      bg.addColorStop(0.5, "#391e4a");
      bg.addColorStop(1, "#0b0d17");
      dctx.fillStyle = bg;
      dctx.fillRect(0, 0, 1080, 1350);

      const glow = dctx.createRadialGradient(540, 620, 40, 540, 620, 440);
      glow.addColorStop(0, "rgba(245, 158, 11, 0.55)");
      glow.addColorStop(1, "rgba(245, 158, 11, 0)");
      dctx.fillStyle = glow;
      dctx.fillRect(0, 0, 1080, 1350);

      dctx.strokeStyle = "rgba(251, 191, 36, 0.75)";
      dctx.lineWidth = 8;
      dctx.beginPath();
      dctx.arc(540, 600, 240, 0, Math.PI * 2);
      dctx.stroke();

      dctx.fillStyle = "#fef3c7";
      dctx.font = "700 64px Georgia, serif";
      dctx.textAlign = "center";
      dctx.fillText("LUXE EDITION", 540, 585);
      dctx.fillStyle = "#c4b5fd";
      dctx.font = "600 32px system-ui, sans-serif";
      dctx.fillText("AI STUDIO SPOTLIGHT", 540, 650);
    }

    const blob = await new Promise<Blob | null>((res) =>
      demoCanvas.toBlob((b) => res(b), "image/png")
    );
    if (!blob) return;
    const file = new File([blob], "luxury-demo-product.png", { type: "image/png" });
    const url = URL.createObjectURL(file);
    setAssets([
      {
        id: "demo-1",
        type: "image",
        name: "luxury-demo-product.png",
        url,
        file,
        width: 1080,
        height: 1350,
      },
    ]);
    setBrandName("AURA LUXE");
    setWizardOpen(true);
  };

  const handleWizardConfirm = async (cfg: {
    language: LanguageCode;
    gender: VoiceGender;
    voiceId: string;
    conversion: VoiceConversionMode;
    aspectRatio: AspectRatio;
    targetDuration: TargetDuration;
    category: BusinessCategory;
    brandName: string;
    businessProfile: CustomBusinessProfile;
    customGoal: string;
  }) => {
    setWizardOpen(false);
    setAspectRatio(cfg.aspectRatio);
    setTargetDuration(cfg.targetDuration);
    setCategory(cfg.category);
    setBrandName(cfg.brandName);
    setBusinessProfile(cfg.businessProfile);
    window.localStorage.setItem("voxreel_business_profile", JSON.stringify(cfg.businessProfile));

    const nextVoice: VoiceSettings = {
      ...voiceSettings,
      language: cfg.language,
      gender: cfg.gender,
      voiceId: cfg.voiceId,
      conversion: cfg.conversion,
    };
    setVoiceSettings(nextVoice);

    setAnalyzing(true);
    setStatusBanner("Analyzing media frames, lighting & crafting pro marketing scenes...");
    try {
      const result = await analyzeMediaWithAI({
        assets,
        language: cfg.language,
        category: cfg.category,
        targetDuration: cfg.targetDuration,
        brandName: cfg.brandName,
        customProfile: cfg.businessProfile,
        customGoal: cfg.customGoal,
        geminiApiKey,
      });
      setAnalysis(result);
      setSelectedSceneIndex(0);
      setAnalyzing(false);
      await synthesizeScriptVoice(result.scenes, nextVoice);
    } catch {
      setAnalyzing(false);
    }
  };

  const handleCheckCurrentVoice = async () => {
    const langCfg = LANGUAGES[voiceSettings.language];
    const sample = analysis.scenes[0]?.voiceoverLine || langCfg.sampleTestPhrase;
    setStatusBanner(`Previewing realistic ${langCfg.name} voice...`);
    const ctx = new AudioContext();
    const { buffer, usedFallbackSpeech } = await generateNeuralSpeechBuffer(
      sample,
      voiceSettings,
      ctx
    );
    if (buffer) {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      src.onended = () => ctx.close().catch(() => undefined);
      src.start(0);
    } else if (usedFallbackSpeech) {
      await speakWithWebSpeechFallback(sample, voiceSettings);
      ctx.close().catch(() => undefined);
    }
  };

  const handleExportHDVideo = async () => {
    if (exportProgress !== null) return;
    stopPlayback();
    setExportedUrl(null);
    setExportProgress(1);
    setStatusBanner(
      `Rendering ${targetDuration.toFixed(0)}s HD ${aspectRatio} video with transitions, karaoke captions & AI voice...`
    );

    try {
      const { blob, extension } = await exportStudioVideo({
        assets,
        scenes: analysis.scenes,
        aspectRatio,
        totalDurationSec: targetDuration,
        colorGrade,
        captionStyle,
        brandName,
        ctaText: analysis.cta,
        rtl: LANGUAGES[voiceSettings.language].rtl,
        actionIntensity,
        look: videoLook,
        wordTimings,
        voiceBuffer,
        musicBuffer,
        onProgress: (p) => setExportProgress(p),
      });

      const url = URL.createObjectURL(blob);
      setExportedUrl(url);
      setExportedExt(extension);
      setStatusBanner("HD Video exported and ready for YouTube, Instagram Reels & Snapchat!");
    } catch {
      setStatusBanner("Export interrupted. Please keep the browser tab active while rendering.");
    } finally {
      setExportProgress(null);
    }
  };

  // Timeline Editing Handlers
  const updateSceneAt = (idx: number, patch: Partial<ScriptScene>) => {
    setAnalysis((prev) => ({
      ...prev,
      scenes: prev.scenes.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    }));
  };

  const applySceneList = (rawList: ScriptScene[], selectIdx?: number) => {
    const { scenes, totalSec } = rebalanceScenes(rawList);
    setAnalysis((prev) => ({ ...prev, scenes }));
    setTargetDuration(totalSec);
    if (selectIdx !== undefined) {
      setSelectedSceneIndex(Math.max(0, Math.min(scenes.length - 1, selectIdx)));
    }
  };

  const handleAddScene = () => {
    const last = analysis.scenes[analysis.scenes.length - 1];
    const newScene: ScriptScene = {
      id: `scene-${analysis.scenes.length + 1}`,
      startSec: last?.endSec ?? 0,
      endSec: (last?.endSec ?? 0) + 6,
      caption: LANGUAGES[voiceSettings.language].sampleTestPhrase.slice(0, 48),
      voiceoverLine: LANGUAGES[voiceSettings.language].sampleTestPhrase,
      motionPreset: "ken-burns-in",
      transition: "crossfade",
      mediaAssetIndex: analysis.scenes.length,
      clipSpeed: 1,
    };
    applySceneList([...analysis.scenes, newScene], analysis.scenes.length);
  };

  const handleDuplicateScene = (idx: number) => {
    const target = analysis.scenes[idx];
    if (!target) return;
    const copy: ScriptScene = { ...target, id: `${target.id}-copy` };
    const next = [...analysis.scenes];
    next.splice(idx + 1, 0, copy);
    applySceneList(next, idx + 1);
  };

  const handleMoveScene = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= analysis.scenes.length) return;
    const next = [...analysis.scenes];
    const [removed] = next.splice(idx, 1);
    next.splice(targetIdx, 0, removed);
    applySceneList(next, targetIdx);
  };

  const handleDeleteScene = (idx: number) => {
    if (analysis.scenes.length <= 1) return;
    const next = analysis.scenes.filter((_, i) => i !== idx);
    applySceneList(next, Math.max(0, idx - 1));
  };

  const handleResizeScene = (idx: number, deltaSec: number) => {
    const next = analysis.scenes.map((s, i) => {
      if (i !== idx) return s;
      const curDur = s.endSec - s.startSec;
      const nextDur = Math.max(2, Math.min(25, curDur + deltaSec));
      return { ...s, endSec: s.startSec + nextDur };
    });
    applySceneList(next, idx);
  };

  const activeScene =
    analysis.scenes.find((s) => currentTime >= s.startSec && currentTime < s.endSec) ??
    analysis.scenes[0];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Luxury Studio Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070910]/90 backdrop-blur-xl px-4 lg:px-6 py-3">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-violet-600 flex items-center justify-center shadow-lg shadow-amber-500/25">
              <Sparkles className="w-5 h-5 text-black" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-white">
                  VoxReel AI Studio
                </h1>
                <span className="rounded-full border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                  PRO NLE SUITE
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 hidden sm:block">
                AI Video Editor · Neural Kannada/Hindi/Tamil/Urdu/English Voices · Image-to-Action HD
              </p>
            </div>
          </div>

          <div className="hidden xl:flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
            {(
              [
                { r: "9:16", label: "Reels / Snap (9:16)", Icon: Smartphone },
                { r: "16:9", label: "YouTube (16:9)", Icon: Monitor },
                { r: "1:1", label: "Square Ad (1:1)", Icon: Square },
              ] as const
            ).map(({ r, label, Icon }) => (
              <button
                key={r}
                type="button"
                onClick={() => setAspectRatio(r)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  aspectRatio === r
                    ? "bg-white/15 text-white shadow-sm"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-amber-400" />
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setKeyModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10 transition cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">
                {geminiApiKey ? "Vision Key Active" : "Free Vision Key"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDeployOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10 transition cursor-pointer"
            >
              <Rocket className="w-3.5 h-3.5 text-violet-400" />
              <span className="hidden md:inline">Deploy to Vercel</span>
            </button>

            <button
              type="button"
              onClick={handleExportHDVideo}
              disabled={exportProgress !== null}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 px-4 py-2 text-xs font-bold text-black shadow-lg shadow-amber-500/25 hover:brightness-110 disabled:opacity-60 transition cursor-pointer"
            >
              {exportProgress !== null ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Exporting {exportProgress}%
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  Export HD Video
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {statusBanner && (
        <div className="border-b border-amber-500/20 bg-amber-500/10 px-4 py-2 text-center text-xs text-amber-200 flex items-center justify-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}

      {/* Mobile-First Studio Navigation Bar */}
      <div className="lg:hidden sticky top-[61px] z-20 border-b border-white/10 bg-[#080a12]/95 backdrop-blur-lg px-3 py-2 space-y-2">
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-white/[0.04] p-1">
          {(
            [
              { id: "preview", label: "Preview" },
              { id: "media", label: "Media & Look" },
              { id: "voice", label: "Voice & AI" },
              { id: "timeline", label: "Timeline" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setMobileTab(t.id)}
              className={`rounded-lg py-2 text-[11px] font-semibold transition ${
                mobileTab === t.id
                  ? "bg-amber-500 text-black shadow-sm"
                  : "text-zinc-300 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-1.5">
          {(["9:16", "16:9", "1:1"] as AspectRatio[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setAspectRatio(r)}
              className={`flex-1 rounded-lg border py-1.5 text-[11px] font-medium ${
                aspectRatio === r
                  ? "border-amber-400 bg-amber-500/15 text-amber-200"
                  : "border-white/10 text-zinc-400"
              }`}
            >
              {r === "9:16" ? "9:16 Reels" : r === "16:9" ? "16:9 YT" : "1:1 Square"}
            </button>
          ))}
        </div>
      </div>

      {/* Main 3-Column Pro Workspace */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 p-3 sm:p-4 lg:p-5">
        {/* LEFT RAIL: Tabs for Media / Video Look & Film / Agency Templates */}
        <section
          className={`lg:col-span-3 rounded-2xl border border-white/10 bg-[#0c0e17]/90 flex-col overflow-hidden ${
            mobileTab === "media" ? "flex" : "hidden lg:flex"
          }`}
        >
          <div className="grid grid-cols-3 border-b border-white/10 bg-black/30 p-1.5 gap-1">
            {(
              [
                { id: "media", label: "Media", Icon: UploadCloud },
                { id: "look", label: "Pro Look", Icon: SlidersHorizontal },
                { id: "templates", label: "Templates", Icon: Sparkles },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setLeftTab(id)}
                className={`inline-flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition cursor-pointer ${
                  leftTab === id
                    ? "bg-white/15 text-white shadow-sm"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-amber-400" />
                {label}
              </button>
            ))}
          </div>

          <div className="flex-1 p-4 space-y-4 overflow-y-auto max-h-[640px]">
            {leftTab === "media" && (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                    Upload Video or Photos
                  </h2>
                  <button
                    type="button"
                    onClick={handleLoadSampleDemo}
                    className="text-[11px] font-medium text-amber-300 hover:underline cursor-pointer"
                  >
                    Load Sample Demo
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*,image/*"
                  multiple
                  onChange={(e) => handleFilesSelected(e.target.files)}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleFilesSelected(e.dataTransfer.files);
                  }}
                  className="w-full rounded-xl border border-dashed border-white/20 bg-white/[0.02] hover:border-amber-400/60 hover:bg-amber-500/[0.04] p-4 text-center transition cursor-pointer group"
                >
                  <div className="mx-auto w-9 h-9 rounded-full bg-white/5 flex items-center justify-center mb-1.5 group-hover:scale-105 transition">
                    <ImagePlus className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-xs font-semibold text-white">
                    Drop Video or Photos Here
                  </div>
                  <div className="text-[10px] text-zinc-400 mt-0.5">
                    MP4, MOV, WebM or JPG/PNG
                  </div>
                </button>

                {assets.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-zinc-400">
                      <span>{assets.length} asset(s) ready</span>
                      <button
                        type="button"
                        onClick={() => setWizardOpen(true)}
                        className="text-violet-300 hover:underline font-medium"
                      >
                        Setup Wizard
                      </button>
                    </div>
                    <div className="space-y-1.5 max-h-32 overflow-y-auto">
                      {assets.map((a, idx) => (
                        <div
                          key={a.id}
                          className="flex items-center justify-between rounded-lg border border-white/10 bg-black/40 px-2.5 py-1.5 text-xs"
                        >
                          <div className="flex items-center gap-2 truncate">
                            {a.type === "video" ? (
                              <Video className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                            ) : (
                              <Film className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            )}
                            <span className="truncate text-zinc-200">
                              #{idx + 1} {a.name}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setAssets((prev) => prev.filter((x) => x.id !== a.id))}
                            className="text-zinc-500 hover:text-red-400 ml-2"
                            aria-label="Remove asset"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2.5 pt-2 border-t border-white/10">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
                    <Layers className="w-3.5 h-3.5 text-violet-400" />
                    Duration, Niche & Brand
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { sec: 15, label: "15s" },
                        { sec: 30, label: "30s" },
                        { sec: 60, label: "1 Min" },
                        { sec: 90, label: "1.5 Min" },
                        { sec: 120, label: "2 Min" },
                        { sec: 180, label: "3 Min" },
                      ] as { sec: number; label: string }[]
                    ).map(({ sec, label }) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => {
                          setTargetDuration(sec);
                          applyBusinessToScript(category, sec);
                        }}
                        className={`rounded-lg border py-1.5 text-xs font-semibold transition ${
                          Math.round(targetDuration) === sec
                            ? "border-amber-400 bg-amber-500/15 text-amber-200"
                            : "border-white/10 bg-white/[0.02] text-zinc-400 hover:text-white"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/40 px-3 py-1.5">
                    <span className="text-[11px] text-zinc-400">Custom Length (sec)</span>
                    <input
                      type="number"
                      min={10}
                      max={300}
                      value={Math.round(targetDuration)}
                      onChange={(e) => {
                        const sec = Math.max(10, Math.min(300, Number(e.target.value) || 60));
                        setTargetDuration(sec);
                        applyBusinessToScript(category, sec);
                      }}
                      className="w-20 rounded-lg border border-white/15 bg-black/70 px-2 py-1 text-right text-xs font-mono text-amber-300"
                    />
                  </div>

                  <select
                    value={category}
                    onChange={(e) => {
                      const nextCat = e.target.value as BusinessCategory;
                      setCategory(nextCat);
                      applyBusinessToScript(nextCat, targetDuration);
                    }}
                    className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                  >
                    {BUSINESS_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>

                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.03] p-2.5 space-y-2">
                    <div className="text-[11px] font-semibold text-amber-300">
                      My Editable Business Profile
                    </div>
                    <input
                      type="text"
                      value={brandName}
                      onChange={(e) => {
                        setBrandName(e.target.value);
                        updateBusinessProfile({ businessName: e.target.value });
                      }}
                      placeholder="Business Name (e.g. Rayyan PEB & Welding)"
                      className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={businessProfile.tradeTitle}
                      onChange={(e) => updateBusinessProfile({ tradeTitle: e.target.value })}
                      placeholder="Worker / Trade (e.g. PEB Erector, Welder, Electrician)"
                      className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        value={businessProfile.city}
                        onChange={(e) => updateBusinessProfile({ city: e.target.value })}
                        placeholder="City / Area"
                        className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={businessProfile.phoneCta}
                        onChange={(e) => updateBusinessProfile({ phoneCta: e.target.value })}
                        placeholder="Phone / WhatsApp"
                        className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                    <input
                      type="text"
                      value={businessProfile.keyHighlight}
                      onChange={(e) => updateBusinessProfile({ keyHighlight: e.target.value })}
                      placeholder="Key Offer / Quality Highlight"
                      className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => applyBusinessToScript()}
                      className="w-full rounded-lg bg-amber-500/20 border border-amber-400/40 py-1.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/30 transition cursor-pointer"
                    >
                      Apply Business Details to Script
                    </button>
                  </div>
                </div>
              </>
            )}

            {leftTab === "look" && (
              <div className="space-y-4">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300 mb-2">
                    <Palette className="w-3.5 h-3.5 text-amber-400" />
                    AI Color Grade
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {COLOR_GRADES.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setColorGrade(g.id)}
                        className={`rounded-xl border p-2 text-left transition ${
                          colorGrade === g.id
                            ? "border-amber-400 bg-amber-500/15 text-white"
                            : "border-white/10 bg-white/[0.02] text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        <div className={`h-2 w-full rounded-full bg-gradient-to-r ${g.swatch} mb-1`} />
                        <div className="text-[10px] font-medium truncate">{g.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300 mb-1.5">
                    <Type className="w-3.5 h-3.5 text-violet-400" />
                    Karaoke Caption Style
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {CAPTION_STYLES.map((cs) => (
                      <button
                        key={cs.id}
                        type="button"
                        onClick={() => setCaptionStyle(cs.id)}
                        className={`rounded-lg border py-1.5 text-[11px] font-medium transition ${
                          captionStyle === cs.id
                            ? "border-violet-400 bg-violet-500/15 text-white"
                            : "border-white/10 bg-white/[0.02] text-zinc-400 hover:text-white"
                        }`}
                      >
                        {cs.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pro Look Sliders */}
                <div className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.02] p-3">
                  <LookSlider
                    label="Brightness"
                    value={videoLook.brightness}
                    min={0.75}
                    max={1.3}
                    step={0.02}
                    valLabel={`${Math.round(videoLook.brightness * 100)}%`}
                    onChange={(v) => setVideoLook((p) => ({ ...p, brightness: v }))}
                  />
                  <LookSlider
                    label="Contrast"
                    value={videoLook.contrast}
                    min={0.8}
                    max={1.4}
                    step={0.02}
                    valLabel={`${Math.round(videoLook.contrast * 100)}%`}
                    onChange={(v) => setVideoLook((p) => ({ ...p, contrast: v }))}
                  />
                  <LookSlider
                    label="Saturation"
                    value={videoLook.saturation}
                    min={0.2}
                    max={1.6}
                    step={0.04}
                    valLabel={`${Math.round(videoLook.saturation * 100)}%`}
                    onChange={(v) => setVideoLook((p) => ({ ...p, saturation: v }))}
                  />
                  <LookSlider
                    label="Cinema Vignette"
                    value={videoLook.vignette}
                    min={0}
                    max={1}
                    step={0.05}
                    valLabel={`${Math.round(videoLook.vignette * 100)}%`}
                    onChange={(v) => setVideoLook((p) => ({ ...p, vignette: v }))}
                  />
                  <LookSlider
                    label="35mm Film Grain"
                    value={videoLook.filmGrain}
                    min={0}
                    max={0.45}
                    step={0.03}
                    valLabel={`${Math.round(videoLook.filmGrain * 100)}%`}
                    onChange={(v) => setVideoLook((p) => ({ ...p, filmGrain: v }))}
                  />
                  <LookSlider
                    label="Action Motion Power"
                    value={actionIntensity}
                    min={0.3}
                    max={1.5}
                    step={0.1}
                    valLabel={`${Math.round(actionIntensity * 100)}%`}
                    onChange={setActionIntensity}
                  />
                  <LookSlider
                    label="Uploaded Video Audio"
                    value={videoLook.originalVideoVolume}
                    min={0}
                    max={1}
                    step={0.05}
                    valLabel={`${Math.round(videoLook.originalVideoVolume * 100)}%`}
                    onChange={(v) => setVideoLook((p) => ({ ...p, originalVideoVolume: v }))}
                  />
                </div>

                {/* Framing & Cinema Toggles */}
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setVideoLook((p) => ({ ...p, fitMode: "cover" }))}
                      className={`rounded-lg border py-1.5 text-[11px] font-medium ${
                        videoLook.fitMode === "cover"
                          ? "border-amber-400 bg-amber-500/15 text-amber-200"
                          : "border-white/10 text-zinc-400"
                      }`}
                    >
                      Fill Screen (Cover)
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoLook((p) => ({ ...p, fitMode: "contain" }))}
                      className={`rounded-lg border py-1.5 text-[11px] font-medium ${
                        videoLook.fitMode === "contain"
                          ? "border-amber-400 bg-amber-500/15 text-amber-200"
                          : "border-white/10 text-zinc-400"
                      }`}
                    >
                      Studio Frame
                    </button>
                  </div>

                  <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2 text-xs cursor-pointer">
                    <span className="text-zinc-200">2.35:1 Cinema Letterbox Bars</span>
                    <input
                      type="checkbox"
                      checked={videoLook.letterbox}
                      onChange={(e) =>
                        setVideoLook((p) => ({ ...p, letterbox: e.target.checked }))
                      }
                      className="accent-amber-400"
                    />
                  </label>

                  <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2 text-xs cursor-pointer">
                    <span className="text-zinc-200">Luxury Brand End-Card (CTA)</span>
                    <input
                      type="checkbox"
                      checked={videoLook.endCardEnabled}
                      onChange={(e) =>
                        setVideoLook((p) => ({ ...p, endCardEnabled: e.target.checked }))
                      }
                      className="accent-amber-400"
                    />
                  </label>
                </div>
              </div>
            )}

            {leftTab === "templates" && (
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-zinc-300">
                  1-Click Agency Ad Presets
                </div>
                <p className="text-[11px] text-zinc-400">
                  Instantly configure color grading, karaoke captions, transitions, music, and voice tone.
                </p>
                {LUXURY_TEMPLATES.map((tpl) => {
                  const active = activeTemplateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => applyLuxuryTemplate(tpl)}
                      className={`w-full rounded-xl border p-3 text-left transition cursor-pointer ${
                        active
                          ? "border-amber-400 bg-amber-500/15 text-white"
                          : "border-white/10 bg-white/[0.02] text-zinc-300 hover:border-white/25"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold">{tpl.name}</span>
                        <span className="rounded-full bg-black/50 px-2 py-0.5 text-[9px] text-amber-300">
                          {tpl.badgeText}
                        </span>
                      </div>
                      <div className="text-[10px] text-zinc-400 mt-1">{tpl.subtitle}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* CENTER STAGE: Live HD Canvas Video Preview */}
        <section
          className={`lg:col-span-5 flex-col gap-4 ${
            mobileTab === "preview" ? "flex" : "hidden lg:flex"
          }`}
        >
          <div className="flex-1 rounded-2xl border border-white/10 bg-[#090b12] p-4 flex flex-col items-center justify-between shadow-2xl">
            <div className="w-full flex items-center justify-between text-xs text-zinc-400 mb-3">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-medium text-zinc-200">
                  {aspectRatio === "9:16"
                    ? "1080×1920 HD Vertical"
                    : aspectRatio === "16:9"
                    ? "1920×1080 HD YouTube"
                    : "1080×1080 HD Square"}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-amber-300">
                  {LANGUAGES[voiceSettings.language].nativeName}
                </span>
                <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-violet-300">
                  {voiceSettings.conversion === "natural"
                    ? `${voiceSettings.gender === "girl" ? "Girl" : "Boy"} AI`
                    : voiceSettings.conversion === "boy-to-girl"
                    ? "Boy → Girl"
                    : "Girl → Boy"}
                </span>
              </div>
            </div>

            <div className="w-full flex-1 flex items-center justify-center min-h-[370px] max-h-[540px]">
              <div
                className="relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl shadow-black bg-black flex items-center justify-center"
                style={{
                  aspectRatio:
                    aspectRatio === "9:16" ? "9 / 16" : aspectRatio === "16:9" ? "16 / 9" : "1 / 1",
                  maxHeight: "510px",
                  maxWidth: "100%",
                }}
              >
                <canvas ref={canvasRef} className="w-full h-full object-contain block" />
                {assets.length === 0 && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none">
                    <Sparkles className="w-8 h-8 text-amber-400 mb-2 opacity-80" />
                    <p className="text-sm font-semibold text-white">
                      Upload a Video or Image to Begin
                    </p>
                    <p className="text-xs text-zinc-400 mt-1 max-w-xs">
                      Or click &ldquo;Load Sample Demo&rdquo; to test realistic AI voices, transitions,
                      and timeline editing immediately.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="w-full mt-4 space-y-2.5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="h-10 w-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition shrink-0 cursor-pointer"
                  aria-label={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stopPlayback();
                    setCurrentTime(0);
                  }}
                  className="h-9 w-9 rounded-full border border-white/15 bg-white/5 text-zinc-300 flex items-center justify-center hover:bg-white/10 transition shrink-0"
                  aria-label="Restart"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <div className="flex-1 space-y-1">
                  <input
                    type="range"
                    min={0}
                    max={targetDuration}
                    step={0.1}
                    value={currentTime}
                    onChange={(e) => {
                      stopPlayback();
                      setCurrentTime(parseFloat(e.target.value));
                    }}
                    className="w-full accent-amber-400 h-1.5 bg-white/15 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-zinc-400">
                    <span>{currentTime.toFixed(1)}s</span>
                    <span className="text-zinc-300 truncate max-w-[200px]">
                      {activeScene?.id.toUpperCase()} · {activeScene?.transition}
                    </span>
                    <span>{targetDuration.toFixed(1)}s</span>
                  </div>
                </div>
              </div>

              {exportedUrl && (
                <div className="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2.5">
                  <div className="flex items-center gap-2 text-xs text-emerald-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Your HD AI Video ({exportedExt.toUpperCase()}) is ready!</span>
                  </div>
                  <a
                    href={exportedUrl}
                    download={`voxreel-ai-${voiceSettings.language}-${Math.round(targetDuration)}s.${exportedExt}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-bold text-black hover:brightness-110 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download Video
                  </a>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* RIGHT INSPECTOR: AI Analysis / Voice & Tone Studio / Script Editor */}
        <section
          className={`lg:col-span-4 rounded-2xl border border-white/10 bg-[#0c0e17]/90 flex-col overflow-hidden ${
            mobileTab === "voice" ? "flex" : "hidden lg:flex"
          }`}
        >
          <div className="grid grid-cols-3 border-b border-white/10 bg-black/30 p-1.5 gap-1">
            {(
              [
                { id: "voice", label: "Voice & Tone", Icon: Volume2 },
                { id: "script", label: "Script & Text", Icon: Wand2 },
                { id: "analysis", label: "AI Vision", Icon: Eye },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setRightTab(id)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition cursor-pointer ${
                  rightTab === id
                    ? "bg-white/15 text-white shadow-sm"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-amber-400" />
                {label}
              </button>
            ))}
          </div>

          <div className="flex-1 p-4 overflow-y-auto max-h-[640px]">
            {rightTab === "analysis" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Vision & Scene Report
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      analysis.mode === "gemini-vision"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-violet-500/20 text-violet-300 border border-violet-500/30"
                    }`}
                  >
                    {analysis.mode === "gemini-vision" ? "Gemini Vision AI" : "Smart Local Analyzer"}
                  </span>
                </div>

                {analyzing ? (
                  <div className="rounded-xl border border-white/10 bg-white/[0.02] p-6 text-center space-y-2">
                    <Loader2 className="w-6 h-6 animate-spin text-amber-400 mx-auto" />
                    <div className="text-xs text-zinc-300">Recognizing scenes & writing script...</div>
                  </div>
                ) : (
                  <>
                    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 space-y-2">
                      <div className="text-[11px] font-semibold text-amber-300">Scene Summary</div>
                      <p className="text-xs text-zinc-300 leading-relaxed">{analysis.sceneSummary}</p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 space-y-2">
                      <div className="text-[11px] font-semibold text-zinc-400">
                        Recognized Visual Tags & Mood
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {analysis.detectedObjects.map((tag, i) => (
                          <span
                            key={i}
                            className="rounded-lg border border-white/10 bg-black/40 px-2.5 py-1 text-[11px] text-zinc-200"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-2 pt-2">
                        <span className="text-[11px] text-zinc-400">Palette:</span>
                        {analysis.dominantColors.map((hex, i) => (
                          <div
                            key={i}
                            className="h-5 w-5 rounded-full border border-white/20"
                            style={{ backgroundColor: hex }}
                            title={hex}
                          />
                        ))}
                        <span className="text-[11px] text-zinc-300 ml-auto">
                          {analysis.lightingMood}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.05] p-3.5 space-y-2">
                      <div className="text-[11px] font-semibold text-amber-300">
                        Viral Marketing Hook ({LANGUAGES[voiceSettings.language].name})
                      </div>
                      <p
                        dir={LANGUAGES[voiceSettings.language].rtl ? "rtl" : "ltr"}
                        className="text-xs text-white font-medium"
                      >
                        {analysis.marketingHook}
                      </p>
                      <div className="text-[11px] text-zinc-400 pt-1">
                        CTA:{" "}
                        <input
                          type="text"
                          value={analysis.cta}
                          onChange={(e) =>
                            setAnalysis((p) => ({ ...p, cta: e.target.value }))
                          }
                          className="w-full mt-1 rounded-lg border border-white/10 bg-black/40 px-2.5 py-1 text-xs text-zinc-200"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleWizardConfirm({
                          language: voiceSettings.language,
                          gender: voiceSettings.gender,
                          voiceId: voiceSettings.voiceId,
                          conversion: voiceSettings.conversion,
                          aspectRatio,
                          targetDuration,
                          category,
                          brandName,
                          businessProfile,
                          customGoal: "",
                        })
                      }
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/15 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition cursor-pointer"
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      Re-Analyze Media & Regenerate Script
                    </button>
                  </>
                )}
              </div>
            )}

            {rightTab === "voice" && (
              <VoiceStudioPanel
                settings={voiceSettings}
                musicMood={musicMood}
                hasCustomVoice={hasCustomVoice}
                customVoiceName={customVoiceName}
                synthesizingVoice={synthesizingVoice}
                onChangeSettings={setVoiceSettings}
                onChangeMusic={setMusicMood}
                onCheckVoice={handleCheckCurrentVoice}
                onRegenerateScriptVoice={() =>
                  synthesizeScriptVoice(analysis.scenes, voiceSettings)
                }
                onCustomVoiceLoaded={(buf, name) => {
                  setVoiceBuffer(buf);
                  setWordTimings([]);
                  setHasCustomVoice(true);
                  setCustomVoiceName(name);
                  setStatusBanner(`Converted & loaded "${name}" with ${voiceSettings.conversion}!`);
                }}
                onClearCustomVoice={() => {
                  setHasCustomVoice(false);
                  setCustomVoiceName("");
                  synthesizeScriptVoice(analysis.scenes, voiceSettings);
                }}
              />
            )}

            {rightTab === "script" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Scene Lines ({analysis.scenes.length} Scenes)
                  </span>
                  <button
                    type="button"
                    onClick={() => synthesizeScriptVoice(analysis.scenes, voiceSettings)}
                    disabled={synthesizingVoice}
                    className="inline-flex items-center gap-1 rounded-lg bg-violet-500 px-2.5 py-1 text-[11px] font-semibold text-white hover:brightness-110 disabled:opacity-60"
                  >
                    {synthesizingVoice ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Volume2 className="w-3 h-3" />
                    )}
                    Sync Voice
                  </button>
                </div>

                {analysis.scenes.map((scene, idx) => (
                  <div
                    key={scene.id}
                    onClick={() => setSelectedSceneIndex(idx)}
                    className={`rounded-xl border p-3 space-y-2 transition cursor-pointer ${
                      idx === selectedSceneIndex
                        ? "border-amber-400/60 bg-amber-500/[0.05]"
                        : "border-white/10 bg-white/[0.02]"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono font-semibold text-amber-300">
                        Scene {idx + 1} · {scene.startSec}s–{scene.endSec}s
                      </span>
                      <span className="text-[10px] text-zinc-400">{scene.motionPreset}</span>
                    </div>

                    <div>
                      <label className="block text-[10px] text-zinc-500 mb-0.5">
                        On-Screen Karaoke Caption
                      </label>
                      <input
                        type="text"
                        dir={LANGUAGES[voiceSettings.language].rtl ? "rtl" : "ltr"}
                        value={scene.caption}
                        onChange={(e) => updateSceneAt(idx, { caption: e.target.value })}
                        className="w-full rounded-lg border border-white/10 bg-black/40 px-2.5 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-zinc-500 mb-0.5">
                        AI Voiceover Line ({TONE_PRESETS[voiceSettings.tonePreset].label})
                      </label>
                      <textarea
                        rows={2}
                        dir={LANGUAGES[voiceSettings.language].rtl ? "rtl" : "ltr"}
                        value={scene.voiceoverLine}
                        onChange={(e) => updateSceneAt(idx, { voiceoverLine: e.target.value })}
                        className="w-full rounded-lg border border-white/10 bg-black/40 px-2.5 py-1.5 text-xs text-zinc-200 focus:border-violet-400 focus:outline-none resize-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* BOTTOM MULTI-TRACK NLE VIDEO TIMELINE EDITOR */}
      <div className={mobileTab === "timeline" ? "block" : "hidden lg:block"}>
        <TimelineEditor
          scenes={analysis.scenes}
          selectedIndex={selectedSceneIndex}
          currentTime={currentTime}
          totalDuration={targetDuration}
          assets={assets}
          waveformPeaks={waveformPeaks}
          onSelectScene={setSelectedSceneIndex}
          onSeek={(t) => {
            stopPlayback();
            setCurrentTime(t);
          }}
          onUpdateScene={updateSceneAt}
          onAddScene={handleAddScene}
          onDuplicateScene={handleDuplicateScene}
          onMoveScene={handleMoveScene}
          onDeleteScene={handleDeleteScene}
          onResizeScene={handleResizeScene}
        />
      </div>

      {/* Modals */}
      <UploadWizardModal
        open={wizardOpen}
        assets={assets}
        voiceSettings={voiceSettings}
        aspectRatio={aspectRatio}
        targetDuration={targetDuration}
        category={category}
        brandName={brandName}
        businessProfile={businessProfile}
        onClose={() => setWizardOpen(false)}
        onConfirm={handleWizardConfirm}
      />

      <DeployVercelModal open={deployOpen} onClose={() => setDeployOpen(false)} />

      <FreeKeyModal
        open={keyModalOpen}
        apiKey={geminiApiKey}
        onSave={(k) => {
          setGeminiApiKey(k);
          if (k) window.localStorage.setItem("voxreel_gemini_key", k);
          else window.localStorage.removeItem("voxreel_gemini_key");
        }}
        onClose={() => setKeyModalOpen(false)}
      />
    </div>
  );
}

function LookSlider({
  label,
  value,
  min,
  max,
  step,
  valLabel,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  valLabel: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-zinc-400">{label}</span>
        <span className="font-mono text-zinc-200">{valLabel}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-amber-400 h-1.5 bg-white/10 rounded-lg cursor-pointer"
      />
    </div>
  );
}
