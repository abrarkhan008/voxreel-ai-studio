export type LanguageCode = "kn" | "en" | "hi" | "ta" | "ur";

export type VoiceGender = "girl" | "boy";

export type VoiceConversionMode = "natural" | "boy-to-girl" | "girl-to-boy";

export type VoiceTonePreset =
  | "luxury-promo"
  | "viral-reels"
  | "cinematic-deep"
  | "warm-story"
  | "podcast-crisp";

export type AspectRatio = "9:16" | "16:9" | "1:1";

export type TargetDuration = number;

export type BusinessCategory =
  | "peb"
  | "welding"
  | "electrician"
  | "custom"
  | "ecommerce"
  | "fashion"
  | "food"
  | "realestate"
  | "tech"
  | "fitness"
  | "local";

export interface CustomBusinessProfile {
  businessName: string;
  tradeTitle: string; // e.g., "PEB Sheds, Structural Welding & Industrial Electrical"
  city: string;
  phoneCta: string; // e.g., "Call / WhatsApp +91 98XXX XXXXX"
  keyHighlight: string; // e.g., "Fast erection, heavy steel quality & certified safety"
}

export type MotionPreset =
  | "ken-burns-in"
  | "ken-burns-out"
  | "pan-left"
  | "pan-right"
  | "pulse-action"
  | "orbit-float";

export type TransitionPreset =
  | "crossfade"
  | "whip-zoom"
  | "slide-left"
  | "gold-flash"
  | "noir-dip";

export type ColorGradePreset =
  | "natural"
  | "luxury-gold"
  | "cyber-neon"
  | "warm-film"
  | "studio-clean"
  | "moody-noir";

export type CaptionStyle = "hormozi-pop" | "luxury-serif" | "neon-pill" | "clean-bar";

export type MusicMood = "none" | "luxury-ambient" | "reels-upbeat" | "cinematic-pulse";

export interface WordTiming {
  text: string;
  offsetSec: number;
  durationSec: number;
}

export interface VoiceSettings {
  language: LanguageCode;
  gender: VoiceGender;
  voiceId: string;
  conversion: VoiceConversionMode;
  tonePreset: VoiceTonePreset;
  pitchSemitones: number; // -12 to +12
  speed: number; // 0.75 to 1.45
  warmthDb: number; // -6 to +10
  clarityDb: number; // -6 to +10
  reverbMix: number; // 0 to 0.6
}

export interface VideoLookSettings {
  brightness: number; // 0.75 to 1.3
  contrast: number; // 0.8 to 1.4
  saturation: number; // 0.2 to 1.6
  vignette: number; // 0 to 1
  filmGrain: number; // 0 to 0.45
  letterbox: boolean;
  fitMode: "cover" | "contain";
  endCardEnabled: boolean;
  originalVideoVolume: number; // 0 to 1
}

export interface MediaAsset {
  id: string;
  type: "video" | "image";
  name: string;
  url: string;
  file: File;
  width: number;
  height: number;
  durationSec?: number;
  thumbnailUrl?: string;
}

export interface ScriptScene {
  id: string;
  startSec: number;
  endSec: number;
  caption: string;
  voiceoverLine: string;
  motionPreset: MotionPreset;
  transition: TransitionPreset;
  mediaAssetIndex?: number;
  clipTrimStartSec?: number;
  clipSpeed?: number;
  badgeText?: string;
  lowerThirdTitle?: string;
}

export interface MediaAnalysisResult {
  mode: "gemini-vision" | "local-smart";
  detectedObjects: string[];
  dominantColors: string[];
  lightingMood: string;
  sceneSummary: string;
  marketingHook: string;
  cta: string;
  scenes: ScriptScene[];
}

export interface LuxuryAgencyTemplate {
  id: string;
  name: string;
  subtitle: string;
  category: BusinessCategory;
  colorGrade: ColorGradePreset;
  captionStyle: CaptionStyle;
  musicMood: MusicMood;
  tonePreset: VoiceTonePreset;
  transition: TransitionPreset;
  letterbox: boolean;
  badgeText: string;
}
