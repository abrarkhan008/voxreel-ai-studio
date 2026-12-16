"use client";

import React, { useState } from "react";
import {
  Check,
  Loader2,
  Sparkles,
  Volume2,
  Wand2,
  X,
  ArrowLeftRight,
  Clock,
  Smartphone,
  Monitor,
  Square,
} from "lucide-react";
import { BUSINESS_CATEGORIES, getDefaultVoiceId, LANGUAGES } from "@/lib/languages";
import {
  AspectRatio,
  BusinessCategory,
  CustomBusinessProfile,
  LanguageCode,
  MediaAsset,
  TargetDuration,
  VoiceConversionMode,
  VoiceGender,
  VoiceSettings,
} from "@/lib/types";
import { generateNeuralSpeechBuffer, speakWithWebSpeechFallback } from "@/lib/voiceEngine";

interface UploadWizardModalProps {
  open: boolean;
  assets: MediaAsset[];
  voiceSettings: VoiceSettings;
  aspectRatio: AspectRatio;
  targetDuration: TargetDuration;
  category: BusinessCategory;
  brandName: string;
  businessProfile: CustomBusinessProfile;
  onClose: () => void;
  onConfirm: (config: {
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
  }) => void;
}

export function UploadWizardModal({
  open,
  assets,
  voiceSettings,
  aspectRatio: initialAspect,
  targetDuration: initialDuration,
  category: initialCategory,
  brandName: initialBrand,
  businessProfile: initialProfile,
  onClose,
  onConfirm,
}: UploadWizardModalProps) {
  const [language, setLanguage] = useState<LanguageCode>(voiceSettings.language);
  const [gender, setGender] = useState<VoiceGender>(voiceSettings.gender);
  const [conversion, setConversion] = useState<VoiceConversionMode>(voiceSettings.conversion);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(initialAspect);
  const [targetDuration, setTargetDuration] = useState<TargetDuration>(initialDuration);
  const [category, setCategory] = useState<BusinessCategory>(initialCategory);
  const [brandName, setBrandName] = useState(initialBrand);
  const [profile, setProfile] = useState<CustomBusinessProfile>(initialProfile);
  const [customGoal, setCustomGoal] = useState("");
  const [testingVoice, setTestingVoice] = useState(false);

  if (!open) return null;

  const langCfg = LANGUAGES[language];
  const selectedVoiceId =
    langCfg.voices.find((v) => v.gender === gender)?.id ?? getDefaultVoiceId(language, gender);

  const handleCheckVoice = async () => {
    if (testingVoice) return;
    setTestingVoice(true);
    try {
      const ctx = new AudioContext();
      const testSettings: VoiceSettings = {
        ...voiceSettings,
        language,
        gender,
        voiceId: selectedVoiceId,
        conversion,
      };
      const { buffer, usedFallbackSpeech } = await generateNeuralSpeechBuffer(
        langCfg.sampleTestPhrase,
        testSettings,
        ctx
      );
      if (buffer) {
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(ctx.destination);
        src.onended = () => {
          ctx.close().catch(() => undefined);
          setTestingVoice(false);
        };
        src.start(0);
      } else if (usedFallbackSpeech) {
        await speakWithWebSpeechFallback(langCfg.sampleTestPhrase, testSettings);
        ctx.close().catch(() => undefined);
        setTestingVoice(false);
      } else {
        ctx.close().catch(() => undefined);
        setTestingVoice(false);
      }
    } catch {
      setTestingVoice(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="relative w-full max-w-2xl rounded-2xl border border-white/15 bg-[#0c0e17] shadow-2xl shadow-violet-950/30 overflow-hidden">
        {/* Top gradient highlight */}
        <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-violet-500 to-emerald-400" />

        <div className="p-6 max-h-[90vh] overflow-y-auto space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-300 mb-2">
                <Sparkles className="w-3 h-3" />
                Media Uploaded ({assets.length} {assets[0]?.type === "video" ? "Video" : "Image(s)"})
              </div>
              <h2 className="text-xl font-semibold text-white">
                Configure Your AI Voice & Video Style
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Choose your voice language, test the realistic Girl/Boy AI voice, and generate your
                marketing video with synced captions.
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition"
              aria-label="Close setup"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 1. Language Picker */}
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400 mb-2">
              1. Select AI Voice & Caption Language
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {(Object.keys(LANGUAGES) as LanguageCode[]).map((code) => {
                const cfg = LANGUAGES[code];
                const active = language === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLanguage(code)}
                    className={`rounded-xl border px-3 py-2.5 text-left transition ${
                      active
                        ? "border-amber-400 bg-amber-500/15 text-white shadow-sm shadow-amber-500/20"
                        : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25"
                    }`}
                  >
                    <div className="text-sm font-semibold">{cfg.nativeName}</div>
                    <div className="text-[11px] text-zinc-400">{cfg.name}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Girl / Boy Voice + Boy <-> Girl Converter + Check Voice */}
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                2. AI Voice Gender & Boy ↔ Girl Converter
              </label>
              <button
                type="button"
                onClick={handleCheckVoice}
                disabled={testingVoice}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 px-3 py-1.5 text-xs font-semibold text-black hover:brightness-110 disabled:opacity-60 transition cursor-pointer"
              >
                {testingVoice ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
                {testingVoice ? "Playing Realistic Preview..." : "Check Voice Preview"}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setGender("girl");
                  setConversion("natural");
                }}
                className={`rounded-xl border p-3 text-left transition ${
                  gender === "girl" && conversion === "natural"
                    ? "border-violet-400 bg-violet-500/15 text-white"
                    : "border-white/10 bg-black/30 text-zinc-300 hover:border-white/25"
                }`}
              >
                <div className="text-sm font-semibold">Realistic Girl Voice</div>
                <div className="text-[11px] text-zinc-400">
                  {langCfg.voices.find((v) => v.gender === "girl")?.label}
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setGender("boy");
                  setConversion("natural");
                }}
                className={`rounded-xl border p-3 text-left transition ${
                  gender === "boy" && conversion === "natural"
                    ? "border-violet-400 bg-violet-500/15 text-white"
                    : "border-white/10 bg-black/30 text-zinc-300 hover:border-white/25"
                }`}
              >
                <div className="text-sm font-semibold">Realistic Boy Voice</div>
                <div className="text-[11px] text-zinc-400">
                  {langCfg.voices.find((v) => v.gender === "boy")?.label}
                </div>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400 mr-1">
                <ArrowLeftRight className="w-3 h-3 text-amber-400" />
                Voice Convert:
              </span>
              {(
                [
                  { id: "natural", label: "Natural AI" },
                  { id: "boy-to-girl", label: "Boy → Girl Convert" },
                  { id: "girl-to-boy", label: "Girl → Boy Convert" },
                ] as { id: VoiceConversionMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setConversion(m.id);
                    if (m.id === "boy-to-girl") setGender("boy");
                    if (m.id === "girl-to-boy") setGender("girl");
                  }}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                    conversion === m.id
                      ? "border-amber-400 bg-amber-500/20 text-amber-200"
                      : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Duration & Platform */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400 mb-2">
                3. Video Length (15s to 3+ Min)
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { sec: 15, label: "15s", sub: "Snap" },
                    { sec: 30, label: "30s", sub: "Reels" },
                    { sec: 60, label: "1 Min", sub: "Pro" },
                    { sec: 90, label: "1.5 Min", sub: "Story" },
                    { sec: 120, label: "2 Min", sub: "YouTube" },
                    { sec: 180, label: "3 Min", sub: "Full Ad" },
                  ] as { sec: TargetDuration; label: string; sub: string }[]
                ).map((d) => (
                  <button
                    key={d.sec}
                    type="button"
                    onClick={() => setTargetDuration(d.sec)}
                    className={`rounded-xl border p-2 text-center transition ${
                      targetDuration === d.sec
                        ? "border-amber-400 bg-amber-500/15 text-white"
                        : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1 text-xs font-semibold">
                      <Clock className="w-3 h-3 text-amber-400" />
                      {d.label}
                    </div>
                    <div className="text-[10px] text-zinc-400">{d.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400 mb-2">
                4. Social Platform Ratio
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { ratio: "9:16", label: "Reels/Snap", Icon: Smartphone },
                    { ratio: "16:9", label: "YouTube", Icon: Monitor },
                    { ratio: "1:1", label: "Feed Ad", Icon: Square },
                  ] as const
                ).map(({ ratio, label, Icon }) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => setAspectRatio(ratio)}
                    className={`rounded-xl border p-2.5 text-center transition ${
                      aspectRatio === ratio
                        ? "border-violet-400 bg-violet-500/15 text-white"
                        : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1 text-xs font-semibold">
                      <Icon className="w-3 h-3 text-violet-400" />
                      {ratio}
                    </div>
                    <div className="text-[10px] text-zinc-400">{label}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Business Niche & Editable Business Details */}
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 space-y-3">
            <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              4. Your Business & Trade Details (Editable)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Business / Trade Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as BusinessCategory)}
                  className="w-full rounded-xl border border-white/15 bg-[#121521] px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                >
                  {BUSINESS_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Company / Brand Name
                </label>
                <input
                  type="text"
                  value={profile.businessName || brandName}
                  onChange={(e) => {
                    setBrandName(e.target.value);
                    setProfile((p) => ({ ...p, businessName: e.target.value }));
                  }}
                  placeholder="e.g. Rayyan PEB & Welding Works"
                  className="w-full rounded-xl border border-white/15 bg-[#121521] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Worker / Service Specialty
                </label>
                <input
                  type="text"
                  value={profile.tradeTitle}
                  onChange={(e) => setProfile((p) => ({ ...p, tradeTitle: e.target.value }))}
                  placeholder="e.g. PEB Sheds, MIG Welding & Electrician"
                  className="w-full rounded-xl border border-white/15 bg-[#121521] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  City & Phone / WhatsApp CTA
                </label>
                <input
                  type="text"
                  value={profile.phoneCta}
                  onChange={(e) => setProfile((p) => ({ ...p, phoneCta: e.target.value }))}
                  placeholder="e.g. Bengaluru · Call +91 98XXX XXXXX"
                  className="w-full rounded-xl border border-white/15 bg-[#121521] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">
                Special Offer or Key Highlight (Optional)
              </label>
              <input
                type="text"
                value={customGoal || profile.keyHighlight}
                onChange={(e) => {
                  setCustomGoal(e.target.value);
                  setProfile((p) => ({ ...p, keyHighlight: e.target.value }));
                }}
                placeholder="e.g. Fast steel erection, heavy-duty welding & certified electrical safety"
                className="w-full rounded-xl border border-white/15 bg-[#121521] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/15 px-4 py-2.5 text-sm text-zinc-300 hover:bg-white/5 transition"
            >
              Skip
            </button>
            <button
              type="button"
              onClick={() =>
                onConfirm({
                  language,
                  gender,
                  voiceId: selectedVoiceId,
                  conversion,
                  aspectRatio,
                  targetDuration,
                  category,
                  brandName: profile.businessName || brandName,
                  businessProfile: profile,
                  customGoal,
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 px-5 py-2.5 text-sm font-semibold text-black shadow-lg shadow-amber-500/25 hover:brightness-110 transition cursor-pointer"
            >
              <Wand2 className="w-4 h-4" />
              Analyze & Build {targetDuration}s AI Video
              <Check className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
