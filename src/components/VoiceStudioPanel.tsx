"use client";

import React, { useRef, useState } from "react";
import {
  ArrowLeftRight,
  Loader2,
  Mic,
  Music,
  Sliders,
  Square,
  Upload,
  Volume2,
  Wand2,
} from "lucide-react";
import { getDefaultVoiceId, LANGUAGES, TONE_PRESETS } from "@/lib/languages";
import {
  LanguageCode,
  MusicMood,
  VoiceConversionMode,
  VoiceSettings,
  VoiceTonePreset,
} from "@/lib/types";
import { processVoiceBuffer } from "@/lib/voiceEngine";

interface VoiceStudioPanelProps {
  settings: VoiceSettings;
  musicMood: MusicMood;
  hasCustomVoice: boolean;
  customVoiceName: string;
  synthesizingVoice: boolean;
  onChangeSettings: (next: VoiceSettings) => void;
  onChangeMusic: (mood: MusicMood) => void;
  onCheckVoice: () => void;
  onRegenerateScriptVoice: () => void;
  onCustomVoiceLoaded: (buffer: AudioBuffer, name: string) => void;
  onClearCustomVoice: () => void;
}

export function VoiceStudioPanel({
  settings,
  musicMood,
  hasCustomVoice,
  customVoiceName,
  synthesizingVoice,
  onChangeSettings,
  onChangeMusic,
  onCheckVoice,
  onRegenerateScriptVoice,
  onCustomVoiceLoaded,
  onClearCustomVoice,
}: VoiceStudioPanelProps) {
  const langCfg = LANGUAGES[settings.language];
  const audioInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [recording, setRecording] = useState(false);
  const [convertingUpload, setConvertingUpload] = useState(false);

  const applyTonePreset = (presetId: VoiceTonePreset) => {
    const preset = TONE_PRESETS[presetId];
    onChangeSettings({
      ...settings,
      tonePreset: presetId,
      speed: preset.speed,
      warmthDb: preset.warmthDb,
      clarityDb: preset.clarityDb,
      reverbMix: preset.reverbMix,
    });
  };

  const handleAudioFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setConvertingUpload(true);
    try {
      const ctx = new AudioContext();
      const arr = await file.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arr);
      const processed = await processVoiceBuffer(decoded, settings);
      onCustomVoiceLoaded(processed, file.name);
      await ctx.close();
    } catch {
      // ignore invalid audio
    } finally {
      setConvertingUpload(false);
      e.target.value = "";
    }
  };

  const toggleMicRecord = async () => {
    if (recording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: "audio/webm" });
        const ctx = new AudioContext();
        const decoded = await ctx.decodeAudioData(await blob.arrayBuffer());
        const processed = await processVoiceBuffer(decoded, settings);
        onCustomVoiceLoaded(processed, "Mic Recording (Converted)");
        await ctx.close();
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setRecording(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Language Selection */}
      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
          Voice Language
        </label>
        <div className="grid grid-cols-5 gap-1.5">
          {(Object.keys(LANGUAGES) as LanguageCode[]).map((code) => {
            const cfg = LANGUAGES[code];
            const active = settings.language === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() =>
                  onChangeSettings({
                    ...settings,
                    language: code,
                    voiceId: getDefaultVoiceId(code, settings.gender),
                  })
                }
                className={`rounded-lg border py-1.5 px-1 text-center transition ${
                  active
                    ? "border-amber-400 bg-amber-500/15 text-amber-200"
                    : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
                }`}
              >
                <div className="text-[11px] font-semibold truncate">{cfg.nativeName}</div>
                <div className="text-[9px] opacity-75">{cfg.name}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Neural Voice Actor Picker */}
      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
          AI Voice Model ({langCfg.name})
        </label>
        <div className="grid grid-cols-1 gap-1.5">
          {langCfg.voices.map((v) => {
            const active = settings.voiceId === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() =>
                  onChangeSettings({
                    ...settings,
                    gender: v.gender,
                    voiceId: v.id,
                  })
                }
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left transition ${
                  active
                    ? "border-violet-400 bg-violet-500/15 text-white"
                    : "border-white/10 bg-white/[0.02] text-zinc-300 hover:border-white/25"
                }`}
              >
                <div>
                  <div className="text-xs font-semibold">{v.label}</div>
                  <div className="text-[10px] text-zinc-400">{v.accent}</div>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    v.gender === "girl"
                      ? "bg-pink-500/20 text-pink-300"
                      : "bg-sky-500/20 text-sky-300"
                  }`}
                >
                  {v.gender === "girl" ? "Girl" : "Boy"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Boy <-> Girl Real-Time Voice Converter */}
      <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.04] p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200">
            <ArrowLeftRight className="w-3.5 h-3.5 text-amber-400" />
            Boy ↔ Girl Voice Converter
          </span>
          <span className="text-[10px] text-amber-400/80">Formant + Pitch AI</span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: "natural", label: "Original" },
              { id: "boy-to-girl", label: "Boy → Girl" },
              { id: "girl-to-boy", label: "Girl → Boy" },
            ] as { id: VoiceConversionMode; label: string }[]
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => onChangeSettings({ ...settings, conversion: mode.id })}
              className={`rounded-lg border py-1.5 text-[11px] font-medium transition ${
                settings.conversion === mode.id
                  ? "border-amber-400 bg-amber-500/25 text-amber-100"
                  : "border-white/10 bg-black/30 text-zinc-400 hover:text-white"
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {/* Upload or Record your own voice to convert Boy <-> Girl */}
        <div className="flex items-center gap-2 pt-1">
          <input
            ref={audioInputRef}
            type="file"
            accept="audio/*"
            onChange={handleAudioFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => audioInputRef.current?.click()}
            disabled={convertingUpload}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-[11px] text-zinc-200 hover:border-white/30 transition"
          >
            <Upload className="w-3 h-3" />
            {convertingUpload ? "Converting..." : "Upload Voice"}
          </button>
          <button
            type="button"
            onClick={toggleMicRecord}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
              recording
                ? "border-red-500 bg-red-500/20 text-red-200 animate-pulse"
                : "border-white/15 bg-black/40 text-zinc-200 hover:border-white/30"
            }`}
          >
            {recording ? <Square className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
            {recording ? "Stop Rec" : "Record Mic"}
          </button>
        </div>

        {hasCustomVoice && (
          <div className="flex items-center justify-between rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1.5 text-[11px] text-emerald-200">
            <span className="truncate">Using: {customVoiceName}</span>
            <button
              type="button"
              onClick={onClearCustomVoice}
              className="text-emerald-300 underline ml-2 shrink-0"
            >
              Use AI TTS
            </button>
          </div>
        )}
      </div>

      {/* Tone Presets */}
      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
          AI Tone & Delivery Style
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {(Object.keys(TONE_PRESETS) as VoiceTonePreset[]).map((id) => {
            const p = TONE_PRESETS[id];
            const active = settings.tonePreset === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => applyTonePreset(id)}
                className={`rounded-lg border px-2.5 py-2 text-left transition ${
                  active
                    ? "border-violet-400 bg-violet-500/15 text-white"
                    : "border-white/10 bg-white/[0.02] text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <div className="text-[11px] font-semibold">{p.label}</div>
                <div className="text-[9px] opacity-75 line-clamp-1">{p.description}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Advanced Tone Sliders */}
      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
          <Sliders className="w-3.5 h-3.5 text-violet-400" />
          Pro Voice Tone Controls
        </div>

        <SliderRow
          label="Fine Pitch"
          valueLabel={`${settings.pitchSemitones > 0 ? "+" : ""}${settings.pitchSemitones} st`}
          min={-12}
          max={12}
          step={0.5}
          value={settings.pitchSemitones}
          onChange={(v) => onChangeSettings({ ...settings, pitchSemitones: v })}
        />
        <SliderRow
          label="Speaking Speed"
          valueLabel={`${settings.speed.toFixed(2)}x`}
          min={0.75}
          max={1.45}
          step={0.02}
          value={settings.speed}
          onChange={(v) => onChangeSettings({ ...settings, speed: v })}
        />
        <SliderRow
          label="Warmth / Bass"
          valueLabel={`${settings.warmthDb > 0 ? "+" : ""}${settings.warmthDb} dB`}
          min={-6}
          max={10}
          step={1}
          value={settings.warmthDb}
          onChange={(v) => onChangeSettings({ ...settings, warmthDb: v })}
        />
        <SliderRow
          label="Air / Clarity"
          valueLabel={`${settings.clarityDb > 0 ? "+" : ""}${settings.clarityDb} dB`}
          min={-6}
          max={10}
          step={1}
          value={settings.clarityDb}
          onChange={(v) => onChangeSettings({ ...settings, clarityDb: v })}
        />
        <SliderRow
          label="Studio Reverb"
          valueLabel={`${Math.round(settings.reverbMix * 100)}%`}
          min={0}
          max={0.6}
          step={0.02}
          value={settings.reverbMix}
          onChange={(v) => onChangeSettings({ ...settings, reverbMix: v })}
        />
      </div>

      {/* Background Beat */}
      <div>
        <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
          <Music className="w-3.5 h-3.5 text-amber-400" />
          Royalty-Free Background Beat
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              { id: "none", label: "Voice Only" },
              { id: "luxury-ambient", label: "Luxury Ambient" },
              { id: "reels-upbeat", label: "Trending Reels Beat" },
              { id: "cinematic-pulse", label: "Cinematic Pulse" },
            ] as { id: MusicMood; label: string }[]
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onChangeMusic(m.id)}
              className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                musicMood === m.id
                  ? "border-amber-400 bg-amber-500/15 text-amber-200"
                  : "border-white/10 bg-white/[0.02] text-zinc-400 hover:text-white"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          type="button"
          onClick={onCheckVoice}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 transition cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5" />
          Check Voice
        </button>
        <button
          type="button"
          onClick={onRegenerateScriptVoice}
          disabled={synthesizingVoice}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-3 py-2 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-60 transition cursor-pointer"
        >
          {synthesizingVoice ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Wand2 className="w-3.5 h-3.5" />
          )}
          {synthesizingVoice ? "Rendering..." : "Apply to Video"}
        </button>
      </div>
    </div>
  );
}

function SliderRow({
  label,
  valueLabel,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  valueLabel: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-zinc-400">{label}</span>
        <span className="font-mono text-zinc-200">{valueLabel}</span>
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
