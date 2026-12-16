"use client";

import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  CopyPlus,
  Film,
  Minus,
  Plus,
  Scissors,
  Sparkles,
  Trash2,
  Volume2,
} from "lucide-react";
import { MediaAsset, MotionPreset, ScriptScene, TransitionPreset } from "@/lib/types";

interface TimelineEditorProps {
  scenes: ScriptScene[];
  selectedIndex: number;
  currentTime: number;
  totalDuration: number;
  assets: MediaAsset[];
  waveformPeaks: number[];
  onSelectScene: (index: number) => void;
  onSeek: (timeSec: number) => void;
  onUpdateScene: (index: number, patch: Partial<ScriptScene>) => void;
  onAddScene: () => void;
  onDuplicateScene: (index: number) => void;
  onMoveScene: (index: number, dir: -1 | 1) => void;
  onDeleteScene: (index: number) => void;
  onResizeScene: (index: number, deltaSec: number) => void;
}

const TRANSITIONS: { id: TransitionPreset; label: string }[] = [
  { id: "crossfade", label: "Crossfade" },
  { id: "whip-zoom", label: "Whip Zoom" },
  { id: "gold-flash", label: "Gold Flash" },
  { id: "slide-left", label: "Slide Left" },
  { id: "noir-dip", label: "Noir Dip" },
];

const MOTIONS: { id: MotionPreset; label: string }[] = [
  { id: "ken-burns-in", label: "Zoom In" },
  { id: "ken-burns-out", label: "Zoom Out" },
  { id: "pan-right", label: "Pan Right" },
  { id: "pan-left", label: "Pan Left" },
  { id: "pulse-action", label: "Beat Action" },
  { id: "orbit-float", label: "3D Float" },
];

export function TimelineEditor({
  scenes,
  selectedIndex,
  currentTime,
  totalDuration,
  assets,
  waveformPeaks,
  onSelectScene,
  onSeek,
  onUpdateScene,
  onAddScene,
  onDuplicateScene,
  onMoveScene,
  onDeleteScene,
  onResizeScene,
}: TimelineEditorProps) {
  const safeSelected = Math.min(selectedIndex, Math.max(0, scenes.length - 1));
  const activeScene = scenes[safeSelected];
  const playheadPct = Math.min(100, Math.max(0, (currentTime / Math.max(0.1, totalDuration)) * 100));

  return (
    <div className="max-w-[1600px] w-full mx-auto px-4 lg:px-5 pb-6">
      <div className="rounded-2xl border border-white/10 bg-[#0b0d15]/95 p-4 space-y-3 shadow-2xl">
        {/* Timeline Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Scissors className="w-4 h-4 text-amber-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
              Pro Multi-Track Video Timeline Editor
            </h3>
            <span className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] font-mono text-zinc-400">
              {scenes.length} Scenes · {totalDuration.toFixed(1)}s Total
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onAddScene}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-500/25 transition cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Add Scene
            </button>
            <button
              type="button"
              onClick={() => onDuplicateScene(safeSelected)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-zinc-200 hover:bg-white/10 transition cursor-pointer"
            >
              <CopyPlus className="w-3 h-3" /> Duplicate
            </button>
            <button
              type="button"
              disabled={safeSelected === 0}
              onClick={() => onMoveScene(safeSelected, -1)}
              className="rounded-lg border border-white/10 bg-white/[0.04] p-1 text-zinc-300 hover:bg-white/10 disabled:opacity-35"
              title="Move Scene Left"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={safeSelected >= scenes.length - 1}
              onClick={() => onMoveScene(safeSelected, 1)}
              className="rounded-lg border border-white/10 bg-white/[0.04] p-1 text-zinc-300 hover:bg-white/10 disabled:opacity-35"
              title="Move Scene Right"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onResizeScene(safeSelected, -1)}
              className="inline-flex items-center gap-0.5 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] text-zinc-300 hover:bg-white/10"
              title="Shorten scene by 1s"
            >
              <Minus className="w-3 h-3" /> 1s
            </button>
            <button
              type="button"
              onClick={() => onResizeScene(safeSelected, 1)}
              className="inline-flex items-center gap-0.5 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] text-zinc-300 hover:bg-white/10"
              title="Extend scene by 1s"
            >
              <Plus className="w-3 h-3" /> 1s
            </button>
            <button
              type="button"
              disabled={scenes.length <= 1}
              onClick={() => onDeleteScene(safeSelected)}
              className="rounded-lg border border-red-500/25 bg-red-500/10 p-1 text-red-300 hover:bg-red-500/20 disabled:opacity-30"
              title="Delete Selected Scene"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Visual Track Container with Playhead */}
        <div className="relative rounded-xl border border-white/10 bg-black/50 p-2.5 space-y-2 overflow-hidden">
          {/* Playhead vertical needle */}
          <div
            className="pointer-events-none absolute top-0 bottom-0 z-20 w-0.5 bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.9)]"
            style={{ left: `calc(${playheadPct}% )` }}
          >
            <div className=" -ml-1.5 h-2.5 w-3.5 rounded-b-sm bg-amber-400" />
          </div>

          {/* Track 1: Video / Image Scenes */}
          <div className="flex items-stretch gap-1.5 min-h-[66px]">
            {scenes.map((scene, idx) => {
              const dur = Math.max(1, scene.endSec - scene.startSec);
              const widthPct = (dur / Math.max(0.1, totalDuration)) * 100;
              const isSelected = idx === safeSelected;
              const assignedAsset =
                assets.length > 0
                  ? assets[(scene.mediaAssetIndex ?? idx) % assets.length]
                  : undefined;

              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => {
                    onSelectScene(idx);
                    onSeek(scene.startSec);
                  }}
                  style={{ width: `${widthPct}%` }}
                  className={`relative group rounded-lg border p-2 text-left transition overflow-hidden flex flex-col justify-between cursor-pointer min-w-[76px] ${
                    isSelected
                      ? "border-amber-400 bg-gradient-to-br from-amber-500/20 via-violet-500/15 to-black ring-1 ring-amber-400/50"
                      : "border-white/10 bg-white/[0.04] hover:border-white/30"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[10px]">
                    <span className="font-mono font-bold text-amber-300">S{idx + 1}</span>
                    <span className="font-mono text-zinc-400">{dur.toFixed(1)}s</span>
                  </div>
                  <div className="text-[11px] font-medium text-white truncate">
                    {scene.caption || "Scene"}
                  </div>
                  <div className="flex items-center justify-between gap-1 text-[9px] text-zinc-400">
                    <span className="truncate flex items-center gap-0.5">
                      <Film className="w-2.5 h-2.5 text-violet-400 shrink-0" />
                      {assignedAsset ? assignedAsset.name.slice(0, 10) : scene.motionPreset}
                    </span>
                    <span className="rounded bg-black/50 px-1 py-0.5 text-[8px] text-amber-200/80">
                      {scene.transition}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Track 2: AI Voice Waveform Track */}
          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-2.5 py-1.5">
            <div className="flex items-center gap-1 text-[10px] font-semibold text-emerald-300 shrink-0 w-20">
              <Volume2 className="w-3 h-3" />
              AI Voice
            </div>
            <div className="flex-1 flex items-center gap-[2px] h-7">
              {waveformPeaks.map((amp, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-full bg-gradient-to-t from-violet-500/70 to-emerald-400/90 transition-all"
                  style={{ height: `${Math.round(amp * 100)}%` }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Selected Scene Quick-Edit Inspector Bar */}
        {activeScene && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 pt-1 border-t border-white/10">
            <div>
              <label className="block text-[10px] text-zinc-400 mb-1">
                Scene {safeSelected + 1} Clip / Photo
              </label>
              <select
                value={activeScene.mediaAssetIndex ?? safeSelected}
                onChange={(e) =>
                  onUpdateScene(safeSelected, { mediaAssetIndex: Number(e.target.value) })
                }
                disabled={assets.length === 0}
                className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white disabled:opacity-40"
              >
                {assets.length === 0 ? (
                  <option value={0}>No media uploaded</option>
                ) : (
                  assets.map((a, i) => (
                    <option key={a.id} value={i}>
                      #{i + 1}: {a.name}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-zinc-400 mb-1">Camera Action</label>
              <select
                value={activeScene.motionPreset}
                onChange={(e) =>
                  onUpdateScene(safeSelected, { motionPreset: e.target.value as MotionPreset })
                }
                className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white"
              >
                {MOTIONS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-zinc-400 mb-1">Transition In</label>
              <select
                value={activeScene.transition}
                onChange={(e) =>
                  onUpdateScene(safeSelected, { transition: e.target.value as TransitionPreset })
                }
                className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white"
              >
                {TRANSITIONS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-zinc-400 mb-1">Clip Speed</label>
              <select
                value={activeScene.clipSpeed ?? 1}
                onChange={(e) =>
                  onUpdateScene(safeSelected, { clipSpeed: parseFloat(e.target.value) })
                }
                className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white"
              >
                <option value={0.5}>0.5x Slow-Mo</option>
                <option value={0.75}>0.75x Smooth</option>
                <option value={1}>1.0x Normal</option>
                <option value={1.25}>1.25x Crisp</option>
                <option value={1.5}>1.5x Fast</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1 text-[10px] text-zinc-400 mb-1">
                <Sparkles className="w-2.5 h-2.5 text-amber-400" /> Promo Badge Pill
              </label>
              <input
                type="text"
                value={activeScene.badgeText ?? ""}
                onChange={(e) => onUpdateScene(safeSelected, { badgeText: e.target.value })}
                placeholder="e.g. 50% OFF / NEW"
                className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-600"
              />
            </div>

            <div>
              <label className="block text-[10px] text-zinc-400 mb-1">
                Lower-Third Title Card
              </label>
              <input
                type="text"
                value={activeScene.lowerThirdTitle ?? ""}
                onChange={(e) => onUpdateScene(safeSelected, { lowerThirdTitle: e.target.value })}
                placeholder="e.g. Limited Launch Drop"
                className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-600"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
