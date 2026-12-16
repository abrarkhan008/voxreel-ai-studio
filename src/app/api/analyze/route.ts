import { NextRequest, NextResponse } from "next/server";
import { LANGUAGES } from "@/lib/languages";
import { LanguageCode, MotionPreset } from "@/lib/types";

const VALID_MOTIONS: MotionPreset[] = [
  "ken-burns-in",
  "ken-burns-out",
  "pan-left",
  "pan-right",
  "pulse-action",
  "orbit-float",
];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const keyframes: string[] = Array.isArray(body?.keyframes) ? body.keyframes.slice(0, 4) : [];
    const language = (body?.language as LanguageCode) || "en";
    const category = typeof body?.category === "string" ? body.category : "ecommerce";
    const targetDuration = Math.max(10, Math.min(300, Number(body?.targetDuration) || 60));
    const brandName = typeof body?.brandName === "string" ? body.brandName.trim() : "";
    const customGoal = typeof body?.customGoal === "string" ? body.customGoal.trim() : "";
    const customProfile = body?.customProfile as
      | { businessName?: string; tradeTitle?: string; city?: string; phoneCta?: string; keyHighlight?: string }
      | undefined;
    const clientApiKey = typeof body?.apiKey === "string" ? body.apiKey.trim() : "";

    const apiKey = clientApiKey || process.env.GEMINI_API_KEY || "";
    if (!apiKey || keyframes.length === 0) {
      return NextResponse.json({ mode: "local-smart" }, { status: 200 });
    }

    const langConfig = LANGUAGES[language] ?? LANGUAGES.en;
    const sceneCount =
      targetDuration <= 20
        ? 3
        : targetDuration <= 40
        ? 4
        : targetDuration <= 75
        ? 5
        : targetDuration <= 135
        ? 7
        : 9;

    const imageParts = keyframes
      .map((dataUrl) => {
        const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
        if (!match) return null;
        return {
          inlineData: {
            mimeType: match[1],
            data: match[2],
          },
        };
      })
      .filter(Boolean);

    if (imageParts.length === 0) {
      return NextResponse.json({ mode: "local-smart" }, { status: 200 });
    }

    const prompt = `You are an elite viral marketing video director. Analyze the attached visual frames from the user's uploaded ${body?.mediaType || "media"}.
Business niche: ${category}.
Brand name: ${customProfile?.businessName || brandName || "Not specified"}.
Trade / Worker Specialty: ${customProfile?.tradeTitle || "Not specified"}.
City / Service Area: ${customProfile?.city || "Not specified"}.
Key Highlight / Offer: ${customProfile?.keyHighlight || "Not specified"}.
Contact / Call-to-Action: ${customProfile?.phoneCta || "Not specified"}.
User goal: ${customGoal || "High-converting social media marketing reel/video"}.
Target language for script and captions: ${langConfig.name} (${langConfig.nativeName}). Write ALL captions, voiceoverLine, marketingHook, and cta strictly in natural, fluent ${langConfig.name} script.
Target duration: ${targetDuration} seconds, divided evenly into exactly ${sceneCount} scenes.

Return ONLY valid JSON matching this exact schema (no markdown fences):
{
  "detectedObjects": ["item 1", "item 2", "item 3", "item 4"],
  "sceneSummary": "2-sentence summary in English of what is visible in the video/images and why this visual hook works",
  "marketingHook": "punchy 1-sentence opening hook in ${langConfig.name}",
  "cta": "strong closing call to action in ${langConfig.name}",
  "scenes": [
    {
      "id": "scene-1",
      "startSec": 0,
      "endSec": ${Number((targetDuration / sceneCount).toFixed(1))},
      "caption": "short 5-8 word on-screen caption in ${langConfig.name}",
      "voiceoverLine": "natural spoken voiceover sentence in ${langConfig.name}",
      "motionPreset": "ken-burns-in"
    }
  ]
}
Allowed motionPreset values: ${VALID_MOTIONS.join(", ")}.`;

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    const res = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [...imageParts, { text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.7,
        },
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ mode: "local-smart" }, { status: 200 });
    }

    const payload = await res.json();
    const rawJson = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawJson) {
      return NextResponse.json({ mode: "local-smart" }, { status: 200 });
    }

    const parsed = JSON.parse(rawJson);
    const perScene = targetDuration / sceneCount;
    const normalizedScenes = Array.isArray(parsed?.scenes)
      ? parsed.scenes.slice(0, sceneCount).map((s: Record<string, unknown>, idx: number) => ({
          id: `scene-${idx + 1}`,
          startSec: Number((idx * perScene).toFixed(1)),
          endSec: Number(((idx + 1) * perScene).toFixed(1)),
          caption: String(s.caption || ""),
          voiceoverLine: String(s.voiceoverLine || ""),
          motionPreset: VALID_MOTIONS.includes(s.motionPreset as MotionPreset)
            ? (s.motionPreset as MotionPreset)
            : VALID_MOTIONS[idx % VALID_MOTIONS.length],
          transition: idx === 0 ? "crossfade" : idx % 2 === 0 ? "gold-flash" : "whip-zoom",
          mediaAssetIndex: idx,
          clipTrimStartSec: 0,
          clipSpeed: 1,
        }))
      : [];

    if (normalizedScenes.length === 0) {
      return NextResponse.json({ mode: "local-smart" }, { status: 200 });
    }

    return NextResponse.json({
      mode: "gemini-vision",
      detectedObjects: Array.isArray(parsed.detectedObjects)
        ? parsed.detectedObjects.slice(0, 6).map(String)
        : [],
      sceneSummary: String(parsed.sceneSummary || ""),
      marketingHook: String(parsed.marketingHook || ""),
      cta: String(parsed.cta || ""),
      scenes: normalizedScenes,
    });
  } catch (err) {
    console.error("[/api/analyze] fallback to local-smart:", err);
    return NextResponse.json({ mode: "local-smart" }, { status: 200 });
  }
}
