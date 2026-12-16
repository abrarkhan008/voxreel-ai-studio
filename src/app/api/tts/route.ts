import { NextRequest, NextResponse } from "next/server";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const ALLOWED_VOICES = new Set([
  "kn-IN-SapnaNeural",
  "kn-IN-GaganNeural",
  "en-IN-NeerjaExpressiveNeural",
  "en-US-EmmaMultilingualNeural",
  "en-US-AvaMultilingualNeural",
  "en-IN-NeerjaNeural",
  "en-US-AvaNeural",
  "en-US-AndrewMultilingualNeural",
  "en-US-AndrewNeural",
  "en-IN-PrabhatNeural",
  "hi-IN-SwaraNeural",
  "hi-IN-MadhurNeural",
  "ta-IN-PallaviNeural",
  "ta-IN-ValluvarNeural",
  "ur-PK-UzmaNeural",
  "ur-IN-GulNeural",
  "ur-PK-AsadNeural",
  "ur-IN-SalmanNeural",
]);

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function formatRatePercent(rate: number): string {
  const pct = Math.round((rate - 1) * 100);
  if (pct === 0) return "+0%";
  return `${pct > 0 ? "+" : ""}${pct}%`;
}

function formatPitchHz(tonePreset?: string, gender?: string): string {
  const base =
    tonePreset === "cinematic-deep"
      ? -8
      : tonePreset === "luxury-promo"
      ? -2
      : tonePreset === "viral-reels"
      ? 5
      : tonePreset === "warm-story"
      ? 2
      : 0;
  // Subtle natural inflection lift for girl voices if neutral
  const genderNudge = gender === "girl" && base === 0 ? 3 : 0;
  const total = base + genderNudge;
  return `${total >= 0 ? "+" : ""}${total}Hz`;
}

function splitIntoNaturalSegments(text: string, maxChars = 520): string[] {
  const sentences = text
    .split(/(?<=[.!?।॥۔\n])\s+|\s*\.\.\.\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length === 0) return [text.slice(0, maxChars)];

  const chunks: string[] = [];
  let current = "";
  for (const s of sentences) {
    if (current && current.length + s.length + 1 > maxChars) {
      chunks.push(current);
      current = s;
    } else {
      current = current ? `${current} ${s}` : s;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function synthesizeSegment(
  tts: MsEdgeTTS,
  rawSegment: string,
  rateStr: string,
  pitchStr: string,
  includeTimings: boolean
): Promise<{
  audioBuffer: Buffer;
  wordTimings: { text: string; offsetSec: number; durationSec: number }[];
}> {
  const sanitized = escapeXml(rawSegment);
  const { audioStream, metadataStream } = tts.toStream(sanitized, {
    rate: rateStr,
    pitch: pitchStr,
    volume: "+0%",
  });

  const audioChunks: Buffer[] = [];
  const wordTimings: { text: string; offsetSec: number; durationSec: number }[] = [];

  const audioDone = new Promise<void>((resolve, reject) => {
    audioStream.on("data", (chunk: Buffer) => audioChunks.push(Buffer.from(chunk)));
    audioStream.on("end", () => resolve());
    audioStream.on("close", () => resolve());
    audioStream.on("error", (err: Error) => reject(err));
  });

  const metaDone = new Promise<void>((resolve) => {
    if (!metadataStream || !includeTimings) {
      resolve();
      return;
    }
    metadataStream.on("data", (chunk: Buffer) => {
      try {
        const parsed = JSON.parse(chunk.toString("utf8"));
        const entries = Array.isArray(parsed?.Metadata) ? parsed.Metadata : [];
        for (const item of entries) {
          if (item?.Type === "WordBoundary" && item?.Data?.text?.Text) {
            wordTimings.push({
              text: String(item.Data.text.Text),
              offsetSec: Number(item.Data.Offset || 0) / 10_000_000,
              durationSec: Number(item.Data.Duration || 0) / 10_000_000,
            });
          }
        }
      } catch {
        // Ignore partial chunk
      }
    });
    metadataStream.on("end", () => resolve());
    metadataStream.on("close", () => resolve());
    metadataStream.on("error", () => resolve());
  });

  await Promise.all([audioDone, metaDone]);
  return { audioBuffer: Buffer.concat(audioChunks), wordTimings };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawText = typeof body?.text === "string" ? body.text.trim() : "";
    const voiceId =
      typeof body?.voiceId === "string" && ALLOWED_VOICES.has(body.voiceId)
        ? body.voiceId
        : "en-IN-NeerjaExpressiveNeural";
    const rateNum = typeof body?.rate === "number" ? Math.max(0.7, Math.min(1.5, body.rate)) : 1;
    const tonePreset = typeof body?.tonePreset === "string" ? body.tonePreset : "luxury-promo";
    const gender = typeof body?.gender === "string" ? body.gender : "girl";
    const includeTimings = Boolean(body?.includeTimings);
    const inputSegments: string[] | null = Array.isArray(body?.segmentsText)
      ? body.segmentsText.map((s: unknown) => String(s || "").trim()).filter(Boolean)
      : null;

    if (!rawText && (!inputSegments || inputSegments.length === 0)) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    const segmentsToSynth =
      inputSegments && inputSegments.length > 0
        ? inputSegments.slice(0, 14)
        : splitIntoNaturalSegments(rawText.slice(0, 8000));

    const tts = new MsEdgeTTS({
      connectionTimeoutMs: 10000,
      synthesisTimeoutMs: 25000,
    });

    await tts.setMetadata(voiceId, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, {
      wordBoundaryEnabled: includeTimings,
      sentenceBoundaryEnabled: false,
    });

    const rateStr = formatRatePercent(rateNum);
    const pitchStr = formatPitchHz(tonePreset, gender);

    if (includeTimings) {
      const renderedSegments: {
        audioBase64: string;
        wordTimings: { text: string; offsetSec: number; durationSec: number }[];
      }[] = [];

      for (const seg of segmentsToSynth) {
        const res = await synthesizeSegment(tts, seg, rateStr, pitchStr, true);
        if (res.audioBuffer.length > 0) {
          renderedSegments.push({
            audioBase64: res.audioBuffer.toString("base64"),
            wordTimings: res.wordTimings,
          });
        }
      }
      tts.close();

      if (renderedSegments.length === 0) {
        return NextResponse.json({ error: "Empty TTS stream" }, { status: 502 });
      }

      return NextResponse.json(
        {
          segments: renderedSegments,
          mimeType: "audio/mpeg",
        },
        {
          status: 200,
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    const single = await synthesizeSegment(
      tts,
      segmentsToSynth.join(" "),
      rateStr,
      pitchStr,
      false
    );
    tts.close();

    if (single.audioBuffer.length === 0) {
      return NextResponse.json({ error: "Empty TTS stream" }, { status: 502 });
    }

    return new NextResponse(new Uint8Array(single.audioBuffer), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": String(single.audioBuffer.length),
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[/api/tts] error:", err);
    return NextResponse.json(
      { error: "Neural voice synthesis failed; client fallback will be used." },
      { status: 502 }
    );
  }
}
