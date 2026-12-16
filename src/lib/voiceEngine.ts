import { LANGUAGES } from "./languages";
import { MusicMood, VoiceSettings, WordTiming } from "./types";

/**
 * High-overlap (8x) Hann-windowed OLA pitch shifter so Boy <-> Girl conversion
 * preserves exact timing while staying smooth and natural.
 */
function pitchShiftChannel(input: Float32Array, pitchRatio: number): Float32Array {
  if (Math.abs(pitchRatio - 1) < 0.01) {
    return input;
  }

  const length = input.length;
  const output = new Float32Array(length);
  const windowSize = 2048;
  const hopOut = 256;

  const hann = new Float32Array(windowSize);
  for (let i = 0; i < windowSize; i++) {
    hann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (windowSize - 1)));
  }

  const weightSum = new Float32Array(length);
  let readPos = 0;

  for (let writePos = 0; writePos < length - windowSize; writePos += hopOut) {
    const baseRead = Math.floor(readPos);
    for (let i = 0; i < windowSize; i++) {
      const srcIdx = baseRead + i * pitchRatio;
      const idx0 = Math.floor(srcIdx);
      const frac = srcIdx - idx0;
      const s0 = idx0 >= 0 && idx0 < length ? input[idx0] : 0;
      const s1 = idx0 + 1 >= 0 && idx0 + 1 < length ? input[idx0 + 1] : 0;
      const sample = s0 + (s1 - s0) * frac;

      const outIdx = writePos + i;
      if (outIdx < length) {
        const w = hann[i];
        output[outIdx] += sample * w;
        weightSum[outIdx] += w;
      }
    }
    readPos += hopOut;
    if (readPos + windowSize * pitchRatio >= length) {
      break;
    }
  }

  for (let i = 0; i < length; i++) {
    if (weightSum[i] > 0.001) {
      output[i] /= weightSum[i];
    } else if (i < input.length) {
      output[i] = input[i] * 0.15;
    }
  }

  return output;
}

function createReverbImpulse(ctx: BaseAudioContext, durationSec = 0.85, decay = 3.1): AudioBuffer {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * durationSec);
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const channelData = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  return impulse;
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function stitchAudioBuffersWithPause(
  buffers: AudioBuffer[],
  pauseSec = 0.24
): AudioBuffer {
  if (buffers.length === 1) return buffers[0];
  const sampleRate = buffers[0].sampleRate;
  const channels = Math.max(...buffers.map((b) => b.numberOfChannels));
  const pauseSamples = Math.floor(pauseSec * sampleRate);

  const totalSamples =
    buffers.reduce((acc, b) => acc + b.length, 0) +
    pauseSamples * Math.max(0, buffers.length - 1);

  const merged = new AudioBuffer({
    length: Math.max(1, totalSamples),
    numberOfChannels: channels,
    sampleRate,
  });

  let offset = 0;
  buffers.forEach((buf, idx) => {
    for (let ch = 0; ch < channels; ch++) {
      const srcData = buf.getChannelData(Math.min(ch, buf.numberOfChannels - 1));
      merged.getChannelData(ch).set(srcData, offset);
    }
    offset += buf.length + (idx < buffers.length - 1 ? pauseSamples : 0);
  });

  return merged;
}

export async function generateNeuralSpeechBuffer(
  textOrSegments: string | string[],
  settings: VoiceSettings,
  audioCtx: BaseAudioContext
): Promise<{
  buffer: AudioBuffer | null;
  wordTimings: WordTiming[];
  usedFallbackSpeech: boolean;
}> {
  try {
    const isArray = Array.isArray(textOrSegments);
    const fullText = isArray ? textOrSegments.join(" ") : textOrSegments;

    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: fullText,
        segmentsText: isArray ? textOrSegments : undefined,
        voiceId: settings.voiceId,
        rate: settings.speed,
        tonePreset: settings.tonePreset,
        gender: settings.gender,
        includeTimings: true,
      }),
    });

    if (!res.ok) {
      return { buffer: null, wordTimings: [], usedFallbackSpeech: true };
    }

    const data = await res.json();
    const rawSegments: { audioBase64: string; wordTimings?: WordTiming[] }[] =
      Array.isArray(data?.segments)
        ? data.segments
        : data?.audioBase64
        ? [{ audioBase64: data.audioBase64, wordTimings: data.wordTimings }]
        : [];

    if (rawSegments.length === 0) {
      return { buffer: null, wordTimings: [], usedFallbackSpeech: true };
    }

    const decodedBuffers: AudioBuffer[] = [];
    const mergedTimings: WordTiming[] = [];
    const breathPauseSec = 0.24;
    let cumulativeOffsetSec = 0;

    for (let i = 0; i < rawSegments.length; i++) {
      const seg = rawSegments[i];
      const arr = base64ToArrayBuffer(seg.audioBase64);
      const decoded = await audioCtx.decodeAudioData(arr.slice(0));
      decodedBuffers.push(decoded);

      if (Array.isArray(seg.wordTimings)) {
        for (const wt of seg.wordTimings) {
          mergedTimings.push({
            text: wt.text,
            offsetSec: wt.offsetSec + cumulativeOffsetSec,
            durationSec: wt.durationSec,
          });
        }
      }
      cumulativeOffsetSec += decoded.duration + (i < rawSegments.length - 1 ? breathPauseSec : 0);
    }

    const stitched = stitchAudioBuffersWithPause(decodedBuffers, breathPauseSec);
    const processed = await processVoiceBuffer(stitched, { ...settings, speed: 1.0 }, true);

    return { buffer: processed, wordTimings: mergedTimings, usedFallbackSpeech: false };
  } catch {
    return { buffer: null, wordTimings: [], usedFallbackSpeech: true };
  }
}

export async function processVoiceBuffer(
  sourceBuffer: AudioBuffer,
  settings: VoiceSettings,
  skipPlaybackSpeed = false
): Promise<AudioBuffer> {
  let conversionSemitones = 0;
  if (settings.conversion === "boy-to-girl") conversionSemitones = 5.2;
  else if (settings.conversion === "girl-to-boy") conversionSemitones = -5.2;

  const totalSemitones = Math.max(-12, Math.min(12, conversionSemitones + settings.pitchSemitones));
  const pitchRatio = Math.pow(2, totalSemitones / 12);

  const pitchBuffer = new AudioBuffer({
    length: sourceBuffer.length,
    numberOfChannels: sourceBuffer.numberOfChannels,
    sampleRate: sourceBuffer.sampleRate,
  });

  for (let ch = 0; ch < sourceBuffer.numberOfChannels; ch++) {
    const raw = sourceBuffer.getChannelData(ch);
    const shifted = pitchShiftChannel(raw, pitchRatio);
    pitchBuffer.copyToChannel(new Float32Array(shifted), ch);
  }

  const speed = skipPlaybackSpeed ? 1.0 : Math.max(0.7, Math.min(1.5, settings.speed));
  const outLength = Math.max(
    1,
    Math.floor(pitchBuffer.length / speed) + Math.floor(pitchBuffer.sampleRate * 0.25)
  );
  const offline = new OfflineAudioContext(
    pitchBuffer.numberOfChannels,
    outLength,
    pitchBuffer.sampleRate
  );

  const src = offline.createBufferSource();
  src.buffer = pitchBuffer;
  src.playbackRate.value = speed;

  // High-pass sub-rumble filter
  const hpFilter = offline.createBiquadFilter();
  hpFilter.type = "highpass";
  hpFilter.frequency.value =
    settings.conversion === "boy-to-girl" ? 185 : settings.gender === "girl" ? 110 : 75;

  // Natural vocal body / chest warmth
  const warmthFilter = offline.createBiquadFilter();
  warmthFilter.type = "lowshelf";
  warmthFilter.frequency.value = settings.conversion === "girl-to-boy" ? 165 : 220;
  const conversionWarmth =
    settings.conversion === "girl-to-boy"
      ? 4.2
      : settings.conversion === "boy-to-girl"
      ? -1.5
      : settings.gender === "girl"
      ? 1.5
      : 0;
  warmthFilter.gain.value = settings.warmthDb + conversionWarmth;

  // Silky vocal presence / formant shaping
  const formantFilter = offline.createBiquadFilter();
  formantFilter.type = "peaking";
  formantFilter.frequency.value =
    settings.conversion === "boy-to-girl" ? 2200 : settings.gender === "girl" ? 2900 : 1200;
  formantFilter.Q.value = 1.25;
  formantFilter.gain.value =
    settings.conversion === "boy-to-girl"
      ? 3.8
      : settings.conversion === "girl-to-boy"
      ? -1.8
      : settings.gender === "girl"
      ? 2.2
      : 1;

  // De-Esser notch around 6.5kHz so Girl AI voices never sound metallic or harsh
  const deEsser = offline.createBiquadFilter();
  deEsser.type = "peaking";
  deEsser.frequency.value = 6500;
  deEsser.Q.value = 2.6;
  deEsser.gain.value = -3.4;

  // Air & studio silk sheen
  const clarityFilter = offline.createBiquadFilter();
  clarityFilter.type = "highshelf";
  clarityFilter.frequency.value = 9500;
  clarityFilter.gain.value = Math.max(-4, settings.clarityDb * 0.65);

  const compressor = offline.createDynamicsCompressor();
  compressor.threshold.value = -19;
  compressor.knee.value = 20;
  compressor.ratio.value = 3.4;
  compressor.attack.value = 0.005;
  compressor.release.value = 0.18;

  const dryGain = offline.createGain();
  const wetGain = offline.createGain();
  const mix = Math.max(0, Math.min(0.45, settings.reverbMix));
  dryGain.gain.value = 1 - mix * 0.35;
  wetGain.gain.value = mix;

  const convolver = offline.createConvolver();
  convolver.buffer = createReverbImpulse(offline, 0.85, 3.1);

  const masterGain = offline.createGain();
  masterGain.gain.value = 1.12;

  src.connect(hpFilter);
  hpFilter.connect(warmthFilter);
  warmthFilter.connect(formantFilter);
  formantFilter.connect(deEsser);
  deEsser.connect(clarityFilter);
  clarityFilter.connect(compressor);

  compressor.connect(dryGain);
  dryGain.connect(masterGain);

  compressor.connect(convolver);
  convolver.connect(wetGain);
  wetGain.connect(masterGain);

  masterGain.connect(offline.destination);
  src.start(0);

  return offline.startRendering();
}

export function extractWaveformPeaks(buffer: AudioBuffer | null, barCount = 72): number[] {
  if (!buffer) {
    return Array.from({ length: barCount }, (_, i) => 0.14 + 0.08 * Math.sin(i * 0.5));
  }
  const ch = buffer.getChannelData(0);
  const blockSize = Math.max(1, Math.floor(ch.length / barCount));
  const peaks: number[] = [];
  for (let i = 0; i < barCount; i++) {
    let maxVal = 0;
    const start = i * blockSize;
    const end = Math.min(ch.length, start + blockSize);
    for (let j = start; j < end; j += 8) {
      const abs = Math.abs(ch[j]);
      if (abs > maxVal) maxVal = abs;
    }
    peaks.push(Math.max(0.08, Math.min(1, maxVal * 1.35)));
  }
  return peaks;
}

export function speakWithWebSpeechFallback(text: string, settings: VoiceSettings): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const langCfg = LANGUAGES[settings.language];
    const voiceMeta = langCfg.voices.find((v) => v.id === settings.voiceId) ?? langCfg.voices[0];
    utter.lang = voiceMeta.webSpeechLang;
    utter.rate = settings.speed;

    let pitch = 1 + settings.pitchSemitones * 0.04;
    if (settings.conversion === "boy-to-girl" || settings.gender === "girl") {
      pitch = Math.max(1.12, pitch + 0.14);
    } else if (settings.conversion === "girl-to-boy" || settings.gender === "boy") {
      pitch = Math.min(0.85, pitch - 0.15);
    }
    utter.pitch = Math.max(0.5, Math.min(1.8, pitch));

    const voices = window.speechSynthesis.getVoices();
    const matching = voices.find((v) => v.lang.toLowerCase().startsWith(settings.language));
    if (matching) utter.voice = matching;

    utter.onend = () => resolve();
    utter.onerror = () => resolve();
    window.speechSynthesis.speak(utter);
  });
}

export async function generateBackingBeatBuffer(
  mood: MusicMood,
  durationSec: number,
  sampleRate = 44100
): Promise<AudioBuffer | null> {
  if (mood === "none") return null;

  const length = Math.max(1, Math.floor(durationSec * sampleRate));
  const offline = new OfflineAudioContext(2, length, sampleRate);

  const master = offline.createGain();
  master.gain.value = 0.14;
  master.connect(offline.destination);

  if (mood === "luxury-ambient") {
    const chords = [
      [220, 261.63, 329.63, 392.0],
      [174.61, 220, 261.63, 349.23],
      [196.0, 246.94, 293.66, 392.0],
      [164.81, 196.0, 246.94, 329.63],
    ];
    const barDur = 3.0;
    for (let t = 0; t < durationSec; t += barDur) {
      const chord = chords[Math.floor(t / barDur) % chords.length];
      for (const freq of chord) {
        const osc = offline.createOscillator();
        const gain = offline.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.09, t + 0.5);
        gain.gain.exponentialRampToValueAtTime(0.005, Math.min(durationSec, t + barDur));
        osc.connect(gain);
        gain.connect(master);
        osc.start(t);
        osc.stop(Math.min(durationSec, t + barDur + 0.05));
      }
    }
  } else if (mood === "reels-upbeat") {
    const step = 0.25;
    const bassNotes = [110, 110, 130.81, 146.83, 164.81, 146.83, 130.81, 98];
    for (let i = 0; i * step < durationSec; i++) {
      const t = i * step;
      if (i % 2 === 0) {
        const kick = offline.createOscillator();
        const kGain = offline.createGain();
        kick.type = "sine";
        kick.frequency.setValueAtTime(135, t);
        kick.frequency.exponentialRampToValueAtTime(42, t + 0.14);
        kGain.gain.setValueAtTime(0.55, t);
        kGain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        kick.connect(kGain);
        kGain.connect(master);
        kick.start(t);
        kick.stop(t + 0.18);
      }
      const pluck = offline.createOscillator();
      const pGain = offline.createGain();
      pluck.type = "triangle";
      pluck.frequency.value = bassNotes[i % bassNotes.length] * 2;
      pGain.gain.setValueAtTime(0.14, t);
      pGain.gain.exponentialRampToValueAtTime(0.002, t + 0.18);
      pluck.connect(pGain);
      pGain.connect(master);
      pluck.start(t);
      pluck.stop(t + 0.2);
    }
  } else if (mood === "cinematic-pulse") {
    const pulseStep = 0.5;
    for (let i = 0; i * pulseStep < durationSec; i++) {
      const t = i * pulseStep;
      const sub = offline.createOscillator();
      const sGain = offline.createGain();
      sub.type = "sawtooth";
      const filter = offline.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 280;
      sub.frequency.value = i % 8 < 4 ? 73.42 : 65.41;
      sGain.gain.setValueAtTime(0.28, t);
      sGain.gain.exponentialRampToValueAtTime(0.02, t + 0.45);
      sub.connect(filter);
      filter.connect(sGain);
      sGain.connect(master);
      sub.start(t);
      sub.stop(t + 0.48);
    }
  }

  return offline.startRendering();
}
