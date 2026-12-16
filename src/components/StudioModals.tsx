"use client";

import React, { useState } from "react";
import { Check, Copy, ExternalLink, KeyRound, Rocket, X } from "lucide-react";

export function DeployVercelModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const githubCommands = `cd voxreel-ai-studio
git init
git add .
git commit -m "VoxReel AI Studio Pro"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/voxreel-ai-studio.git
git push -u origin main`;

  const vercelCliCommands = `npm install -g vercel
vercel login
vercel --prod`;

  const copyCommands = () => {
    navigator.clipboard.writeText(githubCommands);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#0c0e17] p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-white text-black p-2">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">
                Push to GitHub, Deploy to Vercel & Use on Mobile
              </h3>
              <p className="text-xs text-zinc-400">
                100% Free Vercel Hosting + Installable Mobile App (Android & iPhone)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs text-zinc-300 leading-relaxed">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 space-y-2">
            <div className="font-semibold text-amber-300">Step 1: Push Project to GitHub</div>
            <p className="text-zinc-400">
              Create a new empty repository on <strong>github.com/new</strong> named{" "}
              <code className="text-white">voxreel-ai-studio</code>, then run:
            </p>
            <pre className="rounded-lg bg-black/70 border border-white/10 p-3 font-mono text-[11px] text-emerald-300 overflow-x-auto">
              {githubCommands}
            </pre>
            <button
              type="button"
              onClick={copyCommands}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] hover:bg-white/10"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              {copied ? "Copied GitHub Commands!" : "Copy GitHub Commands"}
            </button>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 space-y-1.5">
            <div className="font-semibold text-violet-300">
              Step 2: Deploy Free on Vercel (Dashboard or CLI)
            </div>
            <ol className="list-decimal list-inside space-y-1 text-zinc-400">
              <li>
                Open{" "}
                <a
                  href="https://vercel.com/new"
                  target="_blank"
                  rel="noreferrer"
                  className="text-white underline inline-flex items-center gap-0.5"
                >
                  vercel.com/new <ExternalLink className="w-3 h-3" />
                </a>{" "}
                and click <strong>Import</strong> on your <code className="text-white">voxreel-ai-studio</code> GitHub repo.
              </li>
              <li>
                (Optional) Under <strong>Environment Variables</strong>, add{" "}
                <code className="text-amber-300">GEMINI_API_KEY</code> for AI Vision object detection.
              </li>
              <li>
                Click <strong>Deploy</strong> — your live HTTPS link (<code className="text-emerald-300">https://voxreel-ai-studio.vercel.app</code>) works on any phone or PC!
              </li>
            </ol>
            <pre className="rounded-lg bg-black/70 border border-white/10 p-2.5 font-mono text-[10px] text-sky-300 overflow-x-auto mt-2">
              {vercelCliCommands}
            </pre>
          </div>

          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.05] p-3.5 space-y-1">
            <div className="font-semibold text-emerald-300">
              Step 3: Install as a Mobile App (Android & iPhone)
            </div>
            <p className="text-zinc-300">
              Open your live Vercel URL on your phone:
              <br />• <strong>Android Chrome:</strong> Tap menu (⋮) → <strong>Add to Home screen / Install app</strong>.
              <br />• <strong>iPhone Safari:</strong> Tap Share (↑) → <strong>Add to Home Screen</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FreeKeyModal({
  open,
  apiKey,
  onSave,
  onClose,
}: {
  open: boolean;
  apiKey: string;
  onSave: (key: string) => void;
  onClose: () => void;
}) {
  const [val, setVal] = useState(apiKey);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0c0e17] p-6 shadow-2xl space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-amber-500/20 text-amber-300 p-2">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">
                Optional Free Gemini Vision Key
              </h3>
              <p className="text-xs text-zinc-400">
                Enhances Image & Video Object Recognition
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-zinc-400 leading-relaxed">
          Your studio already works <strong>100% free with zero API keys</strong> (built-in Neural
          Voices, Boy↔Girl Converter, Scene Analyzer, and HD Export). Adding a free Google AI Studio
          key unlocks deeper AI product & object recognition on your uploaded frames.
        </p>

        <input
          type="password"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder="AIza... (optional free Google AI Studio key)"
          className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none"
        />

        <div className="flex items-center justify-between pt-1">
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noreferrer"
            className="text-xs text-amber-300 hover:underline inline-flex items-center gap-1"
          >
            Get free key at Google AI Studio <ExternalLink className="w-3 h-3" />
          </a>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/15 px-3 py-1.5 text-xs text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onSave(val.trim());
                onClose();
              }}
              className="rounded-xl bg-amber-500 px-4 py-1.5 text-xs font-semibold text-black hover:brightness-110"
            >
              Save Key
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
