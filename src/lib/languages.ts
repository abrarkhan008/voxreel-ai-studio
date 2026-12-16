import {
  BusinessCategory,
  CustomBusinessProfile,
  LanguageCode,
  LuxuryAgencyTemplate,
  MotionPreset,
  ScriptScene,
  TargetDuration,
  TransitionPreset,
  VoiceGender,
  VoiceTonePreset,
} from "./types";

export interface NeuralVoiceOption {
  id: string;
  label: string;
  gender: VoiceGender;
  accent: string;
  webSpeechLang: string;
}

export interface LanguageConfig {
  code: LanguageCode;
  name: string;
  nativeName: string;
  rtl: boolean;
  sampleTestPhrase: string;
  voices: NeuralVoiceOption[];
}

export const LANGUAGES: Record<LanguageCode, LanguageConfig> = {
  kn: {
    code: "kn",
    name: "Kannada",
    nativeName: "ಕನ್ನಡ",
    rtl: false,
    sampleTestPhrase:
      "ನಮಸ್ಕಾರ! ನಿಮ್ಮ ಬ್ರ್ಯಾಂಡ್ ಅನ್ನು ಮುಂದಿನ ಹಂತಕ್ಕೆ ತೆಗೆದುಕೊಂಡು ಹೋಗುವ ಪ್ರೀಮಿಯಂ ಎಐ ವಿಡಿಯೋ ಸಿದ್ಧವಾಗಿದೆ.",
    voices: [
      {
        id: "kn-IN-SapnaNeural",
        label: "Sapna (Realistic Girl)",
        gender: "girl",
        accent: "Kannada Natural",
        webSpeechLang: "kn-IN",
      },
      {
        id: "kn-IN-GaganNeural",
        label: "Gagan (Realistic Boy)",
        gender: "boy",
        accent: "Kannada Natural",
        webSpeechLang: "kn-IN",
      },
    ],
  },
  en: {
    code: "en",
    name: "English",
    nativeName: "English",
    rtl: false,
    sampleTestPhrase:
      "Welcome to the future of brand storytelling. Crisp visuals, studio voice, and effortless conversion.",
    voices: [
      {
        id: "en-IN-NeerjaExpressiveNeural",
        label: "Neerja Expressive (Ultra-Real Girl)",
        gender: "girl",
        accent: "India Expressive",
        webSpeechLang: "en-IN",
      },
      {
        id: "en-US-EmmaMultilingualNeural",
        label: "Emma Multilingual (Ultra-Real Girl)",
        gender: "girl",
        accent: "Global Natural",
        webSpeechLang: "en-US",
      },
      {
        id: "en-US-AvaMultilingualNeural",
        label: "Ava Multilingual (Studio Girl)",
        gender: "girl",
        accent: "Warm Editorial",
        webSpeechLang: "en-US",
      },
      {
        id: "en-IN-NeerjaNeural",
        label: "Neerja Classic (Indian Girl)",
        gender: "girl",
        accent: "India Pro",
        webSpeechLang: "en-IN",
      },
      {
        id: "en-US-AndrewMultilingualNeural",
        label: "Andrew Multilingual (Studio Boy)",
        gender: "boy",
        accent: "Global Natural",
        webSpeechLang: "en-US",
      },
      {
        id: "en-IN-PrabhatNeural",
        label: "Prabhat (Indian Boy)",
        gender: "boy",
        accent: "India Pro",
        webSpeechLang: "en-IN",
      },
    ],
  },
  hi: {
    code: "hi",
    name: "Hindi",
    nativeName: "हिन्दी",
    rtl: false,
    sampleTestPhrase:
      "नमस्ते! आपके बिज़नेस को वायरल बनाने के लिए प्रीमियम क्वालिटी एआई वीडियो और रियलिस्टिक वॉइस तैयार है।",
    voices: [
      {
        id: "hi-IN-SwaraNeural",
        label: "Swara (Realistic Girl)",
        gender: "girl",
        accent: "Hindi Natural",
        webSpeechLang: "hi-IN",
      },
      {
        id: "hi-IN-MadhurNeural",
        label: "Madhur (Realistic Boy)",
        gender: "boy",
        accent: "Hindi Natural",
        webSpeechLang: "hi-IN",
      },
    ],
  },
  ta: {
    code: "ta",
    name: "Tamil",
    nativeName: "தமிழ்",
    rtl: false,
    sampleTestPhrase:
      "வணக்கம்! உங்கள் வணிகத்தை அடுத்த கட்டத்திற்கு கொண்டு செல்லும் பிரீமியம் ஏஐ வீடியோ தயாராக உள்ளது.",
    voices: [
      {
        id: "ta-IN-PallaviNeural",
        label: "Pallavi (Realistic Girl)",
        gender: "girl",
        accent: "Tamil Natural",
        webSpeechLang: "ta-IN",
      },
      {
        id: "ta-IN-ValluvarNeural",
        label: "Valluvar (Realistic Boy)",
        gender: "boy",
        accent: "Tamil Natural",
        webSpeechLang: "ta-IN",
      },
    ],
  },
  ur: {
    code: "ur",
    name: "Urdu",
    nativeName: "اردو",
    rtl: true,
    sampleTestPhrase:
      "السلام علیکم! آپ کے کاروبار کو نمایاں کرنے کے لیے پریمیم اے آئی ویڈیو اور قدرتی آواز تیار ہے۔",
    voices: [
      {
        id: "ur-PK-UzmaNeural",
        label: "Uzma (Realistic Girl)",
        gender: "girl",
        accent: "Urdu Natural",
        webSpeechLang: "ur-PK",
      },
      {
        id: "ur-IN-GulNeural",
        label: "Gul (Soft Girl)",
        gender: "girl",
        accent: "Urdu India",
        webSpeechLang: "ur-IN",
      },
      {
        id: "ur-PK-AsadNeural",
        label: "Asad (Realistic Boy)",
        gender: "boy",
        accent: "Urdu Natural",
        webSpeechLang: "ur-PK",
      },
      {
        id: "ur-IN-SalmanNeural",
        label: "Salman (Deep Boy)",
        gender: "boy",
        accent: "Urdu India",
        webSpeechLang: "ur-IN",
      },
    ],
  },
};

export const TONE_PRESETS: Record<
  VoiceTonePreset,
  {
    label: string;
    description: string;
    speed: number;
    warmthDb: number;
    clarityDb: number;
    reverbMix: number;
  }
> = {
  "luxury-promo": {
    label: "Luxury Brand",
    description: "Silky, expensive ad cadence with warm presence",
    speed: 0.96,
    warmthDb: 3,
    clarityDb: 4,
    reverbMix: 0.14,
  },
  "viral-reels": {
    label: "Trending Reels",
    description: "Fast, punchy hook energy for IG, Shorts & Snap",
    speed: 1.1,
    warmthDb: 1,
    clarityDb: 6,
    reverbMix: 0.05,
  },
  "cinematic-deep": {
    label: "Cinematic Trailer",
    description: "Dramatic slow pacing with deep studio resonance",
    speed: 0.9,
    warmthDb: 6,
    clarityDb: 2,
    reverbMix: 0.25,
  },
  "warm-story": {
    label: "Warm Storytelling",
    description: "Friendly, relatable conversational trust-builder",
    speed: 1.0,
    warmthDb: 4,
    clarityDb: 2,
    reverbMix: 0.08,
  },
  "podcast-crisp": {
    label: "Studio Broadcast",
    description: "Ultra-clear voiceover cut through background music",
    speed: 1.03,
    warmthDb: 0,
    clarityDb: 7,
    reverbMix: 0.02,
  },
};

export const BUSINESS_CATEGORIES: { id: BusinessCategory; label: string; tag: string }[] = [
  { id: "peb", label: "PEB Steel Buildings & Sheds", tag: "Industrial" },
  { id: "welding", label: "Welding & Metal Fabrication", tag: "Heavy Duty" },
  { id: "electrician", label: "Electrician & MEP Services", tag: "24/7 Pro" },
  { id: "custom", label: "My Custom Business (Editable)", tag: "Custom" },
  { id: "ecommerce", label: "E-Commerce & Products", tag: "Best Seller" },
  { id: "fashion", label: "Fashion & Jewellery", tag: "Luxury" },
  { id: "food", label: "Cafe & Restaurant", tag: "Cravings" },
  { id: "realestate", label: "Real Estate & Interiors", tag: "High Ticket" },
  { id: "tech", label: "Tech, App & SaaS", tag: "Modern" },
  { id: "fitness", label: "Fitness & Wellness", tag: "Energetic" },
  { id: "local", label: "Local Business & Salon", tag: "Trust" },
];

interface LocalizedTemplate {
  hook: string;
  cta: string;
  beats: string[]; // 5 story beats so 15s uses 3, 30s uses 4, 60s uses 5
}

const TEMPLATES: Record<LanguageCode, Record<BusinessCategory, LocalizedTemplate>> = {
  en: {
    ecommerce: {
      hook: "Stop scrolling — this is the upgrade everyone is talking about.",
      cta: "Tap the link in bio and order yours before today's stock sells out.",
      beats: [
        "Stop scrolling — this is the upgrade everyone is talking about.",
        "Crafted with precision details you can actually see and feel every single day.",
        "Designed to save you time while delivering effortless, premium performance.",
        "Thousands of creators and customers already trust it in their daily routine.",
        "Tap the link now and claim your exclusive launch offer before stock runs out.",
      ],
    },
    fashion: {
      hook: "True luxury speaks softly, yet turns every head in the room.",
      cta: "Explore the signature collection now — limited pieces available.",
      beats: [
        "True luxury speaks softly, yet turns every head in the room.",
        "Notice the fine texture, timeless silhouette, and studio-grade finish.",
        "Tailored to elevate your presence from daytime elegance to evening spotlight.",
        "Every stitch tells a story of craftsmanship made to outlast passing trends.",
        "Shop the signature drop today — limited handcrafted pieces available.",
      ],
    },
    food: {
      hook: "One look at this fresh drop and your cravings decide for you.",
      cta: "Visit us today or order fresh in minutes — taste the difference.",
      beats: [
        "One look at this fresh drop and your cravings decide for you.",
        "Prepared fresh with handpicked ingredients and signature bold flavors.",
        "Every bite balances rich aroma, crisp texture, and unforgettable taste.",
        "Made for friends, celebrations, and late-night cravings done right.",
        "Drop by our table today or order online in minutes.",
      ],
    },
    realestate: {
      hook: "Imagine waking up inside a space designed around pure calm and light.",
      cta: "Book your private walkthrough today and step into your next address.",
      beats: [
        "Imagine waking up inside a space designed around pure calm and light.",
        "Expansive layouts, refined materials, and thoughtfully curated natural views.",
        "Built in a prime neighborhood minutes from everything your family values.",
        "A rare blend of architectural elegance and lasting investment value.",
        "Schedule your private tour today before these flagship residences are claimed.",
      ],
    },
    tech: {
      hook: "What used to take hours now happens cleanly in seconds.",
      cta: "Try it free today and unlock your fastest workflow yet.",
      beats: [
        "What used to take hours now happens cleanly in seconds.",
        "Intelligent automation meets an interface built for speed and clarity.",
        "Turn raw ideas into polished, publish-ready results with zero friction.",
        "Built for modern teams and solo creators who refuse to slow down.",
        "Start free right now and experience the upgrade for yourself.",
      ],
    },
    fitness: {
      hook: "Consistency beats intensity — when your routine actually excites you.",
      cta: "Join the challenge today and lock in your strongest month yet.",
      beats: [
        "Consistency beats intensity — when your routine actually excites you.",
        "Feel the energy shift from the very first session with guided precision.",
        "Smart recovery, clean form, and measurable progress week after week.",
        "No excuses, no guesswork — just results you can see in the mirror.",
        "Start your transformation today and claim your starter pass.",
      ],
    },
    local: {
      hook: "Looking for quality you can trust right here in your city?",
      cta: "Book your appointment today and experience five-star care.",
      beats: [
        "Looking for quality you can trust right here in your city?",
        "Our specialists bring years of craft, care, and attention to every detail.",
        "Step into a welcoming space where your comfort and results come first.",
        "Rated five stars by hundreds of happy local customers just like you.",
        "Message us or visit today to reserve your priority slot.",
      ],
    },
    peb: {
      hook: "Need a strong, fast-built Pre-Engineered Steel Building for your factory or warehouse?",
      cta: "Call or WhatsApp us today for a free structural quote and site inspection.",
      beats: [
        "Need a strong, fast-built Pre-Engineered Steel Building for your factory or warehouse?",
        "Precision engineered steel trusses, heavy-load columns, and leak-proof roofing.",
        "Built up to 50% faster than traditional construction with certified structural strength.",
        "Our skilled PEB erection team handles fabrication, rigging, and turnkey finishing safely.",
        "Contact us today for an accurate estimate and rapid project delivery.",
      ],
    },
    welding: {
      hook: "Precision welding and custom steel fabrication built to last for decades.",
      cta: "Message or call our fabrication team today for on-site or workshop service.",
      beats: [
        "Precision welding and custom steel fabrication built to last for decades.",
        "From heavy structural girders and gates to stainless steel railings and trusses.",
        "Clean MIG, TIG, and arc welds inspected for maximum strength and smooth finishing.",
        "Experienced welders delivering reliable turnaround for commercial and home projects.",
        "Reach out today for custom measurements and an instant quote.",
      ],
    },
    electrician: {
      hook: "Safe, certified electrical work for your home, factory, or commercial building.",
      cta: "Call our licensed electricians now for fast inspection and 24/7 support.",
      beats: [
        "Safe, certified electrical work for your home, factory, or commercial building.",
        "Complete 3-phase panel wiring, industrial machinery setup, and fault diagnostics.",
        "Clean concealed wiring, earthing protection, and energy-saving LED & solar integration.",
        "Trusted technicians who arrive on time and follow strict safety standards.",
        "Book your electrical service or emergency visit with one quick call today.",
      ],
    },
    custom: {
      hook: "Trusted craftsmanship, honest pricing, and on-time service you can count on.",
      cta: "Contact our team today for a free consultation and fast estimate.",
      beats: [
        "Trusted craftsmanship, honest pricing, and on-time service you can count on.",
        "Skilled professionals dedicated to delivering clean, reliable work every single day.",
        "Using quality materials and modern tools for lasting strength and performance.",
        "Serving commercial and residential clients with pride across your local area.",
        "Call or message us today to book your project and get started fast.",
      ],
    },
  },
  kn: {
    ecommerce: {
      hook: "ಸ್ಕ್ರಾಲ್ ಮಾಡುವುದನ್ನು ನಿಲ್ಲಿಸಿ — ಈಗ ಎಲ್ಲರೂ ಹುಡುಕುತ್ತಿರುವ ಪ್ರೀಮಿಯಂ ಉತ್ಪನ್ನ ಇಲ್ಲಿದೆ!",
      cta: "ಈಗಲೇ ಬಯೋ ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಿ ಮತ್ತು ನಿಮ್ಮ ಆರ್ಡರ್ ಬುಕ್ ಮಾಡಿ.",
      beats: [
        "ಸ್ಕ್ರಾಲ್ ಮಾಡುವುದನ್ನು ನಿಲ್ಲಿಸಿ — ಈಗ ಎಲ್ಲರೂ ಹುಡುಕುತ್ತಿರುವ ಪ್ರೀಮಿಯಂ ಉತ್ಪನ್ನ ಇಲ್ಲಿದೆ!",
        "ಪ್ರತಿ ವಿವರದಲ್ಲೂ ಉತ್ತಮ ಗುಣಮಟ್ಟ ಮತ್ತು ಆಕರ್ಷಕ ವಿನ್ಯಾಸವನ್ನು ನೀವು ಕಾಣಬಹುದು.",
        "ನಿಮ್ಮ ದೈನಂದಿನ ಜೀವನವನ್ನು ಇನ್ನಷ್ಟು ಸುಲಭ ಮತ್ತು ಸ್ಟೈಲಿಶ್ ಆಗಿಸಲು ಇದನ್ನು ತಯಾರಿಸಲಾಗಿದೆ.",
        "ಸಾವಿರಾರು ಗ್ರಾಹಕರು ಈಗಾಗಲೇ ಇದರ ಗುಣಮಟ್ಟವನ್ನು ಮೆಚ್ಚಿಕೊಂಡಿದ್ದಾರೆ.",
        "ಸ್ಟಾಕ್ ಮುಗಿಯುವ ಮುನ್ನವೇ ಈಗಲೇ ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಿ ಆರ್ಡರ್ ಮಾಡಿ!",
      ],
    },
    fashion: {
      hook: "ನಿಜವಾದ ಸ್ಟೈಲ್ ಎಂದರೆ ಎಲ್ಲರ ಕಣ್ಣು ನಿಮ್ಮ ಮೇಲೆ ನಿಲ್ಲುವಂತೆ ಮಾಡುವುದು.",
      cta: "ಹೊಸ ಕಲೆಕ್ಷನ್ ಅನ್ನು ಇಂದೇ ಶಾಪ್ ಮಾಡಿ — ಸೀಮಿತ ಸ್ಟಾಕ್ ಮಾತ್ರ ಲಭ್ಯ.",
      beats: [
        "ನಿಜವಾದ ಸ್ಟೈಲ್ ಎಂದರೆ ಎಲ್ಲರ ಕಣ್ಣು ನಿಮ್ಮ ಮೇಲೆ ನಿಲ್ಲುವಂತೆ ಮಾಡುವುದು.",
        "ಅತ್ಯುತ್ತಮ ಫ್ಯಾಬ್ರಿಕ್, ನವಿರಾದ ಫಿನಿಶಿಂಗ್ ಮತ್ತು ಟ್ರೆಂಡಿಂಗ್ ಲುಕ್ ಇದರ ವಿಶೇಷ.",
        "ಯಾವುದೇ ಪಾರ್ಟಿ ಅಥವಾ ವಿಶೇಷ ಸಂದರ್ಭಕ್ಕೂ ಇದು ಪರ್ಫೆಕ್ಟ್ ಆಯ್ಕೆ.",
        "ಪ್ರತಿ ಡಿಸೈನ್ ಕೂಡ ಪ್ರೀಮಿಯಂ ಅನುಭವ ನೀಡುವಂತೆ ರೂಪಿಸಲಾಗಿದೆ.",
        "ಇಂದೇ ನಿಮ್ಮ ಮೆಚ್ಚಿನ ಕಲೆಕ್ಷನ್ ಆಯ್ಕೆ ಮಾಡಿ, ಲಿಮಿಟೆಡ್ ಆಫರ್ ಪಡೆಯಿರಿ.",
      ],
    },
    food: {
      hook: "ಈ ರುಚಿಯಾದ ದೃಶ್ಯ ನೋಡಿದ ತಕ್ಷಣವೇ ನಿಮಗೂ ತಿನ್ನಬೇಕು ಎನಿಸುವುದು ಖಚಿತ!",
      cta: "ಇಂದೇ ನಮ್ಮ ಸ್ಥಳಕ್ಕೆ ಭೇಟಿ ನೀಡಿ ಅಥವಾ ತಕ್ಷಣ ಆನ್‌ಲೈನ್ ಆರ್ಡರ್ ಮಾಡಿ.",
      beats: [
        "ಈ ರುಚಿಯಾದ ದೃಶ್ಯ ನೋಡಿದ ತಕ್ಷಣವೇ ನಿಮಗೂ ತಿನ್ನಬೇಕು ಎನಿಸುವುದು ಖಚಿತ!",
        "ತಾಜಾ ಪದಾರ್ಥಗಳು ಮತ್ತು ವಿಶೇಷ ಮಸಾಲೆಗಳೊಂದಿಗೆ ಪ್ರತಿದಿನ ತಯಾರಿಸಲಾಗುತ್ತದೆ.",
        "ಮೊದಲ ಬೈಟ್‌ನಲ್ಲೇ ಅದ್ಭುತ ಸುವಾಸನೆ ಮತ್ತು ಮರೆಯಲಾಗದ ರುಚಿ ನಿಮ್ಮದಾಗುತ್ತದೆ.",
        "ಕುಟುಂಬ ಮತ್ತು ಸ್ನೇಹಿತರೊಂದಿಗೆ ಸಂತೋಷದ ಕ್ಷಣಗಳನ್ನು ಕಳೆಯಲು ಬೆಸ್ಟ್ ಸ್ಪಾಟ್.",
        "ಇಂದೇ ಬನ್ನಿ ಅಥವಾ ನಿಮಿಷಗಳಲ್ಲಿ ಮನೆಗೆ ಆರ್ಡರ್ ಮಾಡಿ!",
      ],
    },
    realestate: {
      hook: "ಶಾಂತಿ, ಬೆಳಕು ಮತ್ತು ಆಧುನಿಕ ವಿನ್ಯಾಸವಿರುವ ನಿಮ್ಮ ಕನಸಿನ ಮನೆ ಹೇಗಿರಬೇಕು?",
      cta: "ಇಂದೇ ಪ್ರೈವೇಟ್ ವಿಸಿಟ್ ಬುಕ್ ಮಾಡಿ, ನಿಮ್ಮ ಹೊಸ ವಿಳಾಸವನ್ನು ನೋಡಿ.",
      beats: [
        "ಶಾಂತಿ, ಬೆಳಕು ಮತ್ತು ಆಧುನಿಕ ವಿನ್ಯಾಸವಿರುವ ನಿಮ್ಮ ಕನಸಿನ ಮನೆ ಹೇಗಿರಬೇಕು?",
        "ವಿಶಾಲವಾದ ಕೋಣೆಗಳು, ಪ್ರೀಮಿಯಂ ಇಂಟೀರಿಯರ್ ಮತ್ತು ಸುಂದರ ಪರಿಸರ ಇಲ್ಲಿದೆ.",
        "ನಗರದ ಪ್ರಮುಖ ಸ್ಥಳಗಳಿಗೆ ಹತ್ತಿರವಿರುವ ಅತ್ಯುತ್ತಮ ಲೊಕೇಶನ್.",
        "ನಿಮ್ಮ ಕುಟುಂಬದ ಭವಿಷ್ಯಕ್ಕೆ ಸುರಕ್ಷಿತ ಮತ್ತು ಲಾಭದಾಯಕ ಹೂಡಿಕೆ.",
        "ಇಂದೇ ಸಂಪರ್ಕಿಸಿ ಮತ್ತು ಸೈಟ್ ವಿಸಿಟ್ ಬುಕ್ ಮಾಡಿ.",
      ],
    },
    tech: {
      hook: "ಗಂಟೆಗಟ್ಟಲೆ ಹಿಡಿಯುತ್ತಿದ್ದ ಕೆಲಸ ಈಗ ಕೆಲವೇ ಸೆಕೆಂಡ್‌ಗಳಲ್ಲಿ ಪೂರ್ಣಗೊಳ್ಳುತ್ತದೆ.",
      cta: "ಇಂದೇ ಉಚಿತವಾಗಿ ಪ್ರಯತ್ನಿಸಿ ಮತ್ತು ನಿಮ್ಮ ಕೆಲಸವನ್ನು ವೇಗಗೊಳಿಸಿ.",
      beats: [
        "ಗಂಟೆಗಟ್ಟಲೆ ಹಿಡಿಯುತ್ತಿದ್ದ ಕೆಲಸ ಈಗ ಕೆಲವೇ ಸೆಕೆಂಡ್‌ಗಳಲ್ಲಿ ಪೂರ್ಣಗೊಳ್ಳುತ್ತದೆ.",
        "ಸ್ಮಾರ್ಟ್ ಎಐ ತಂತ್ರಜ್ಞಾನ ಮತ್ತು ಸುಲಭವಾದ ಇಂಟರ್‌ಫೇಸ್ ಒಟ್ಟಿಗೆ ಬಂದಿವೆ.",
        "ನಿಮ್ಮ ಐಡಿಯಾಗಳನ್ನು ಕ್ಷಣಾರ್ಧದಲ್ಲಿ ಪ್ರೊಫೆಷನಲ್ ಫಲಿತಾಂಶವಾಗಿ ಬದಲಾಯಿಸಿ.",
        "ವೇಗವಾಗಿ ಬೆಳೆಯುತ್ತಿರುವ ಕ್ರಿಯೇಟರ್ಸ್ ಮತ್ತು ಬ್ರ್ಯಾಂಡ್‌ಗಳಿಗೆ ಇದು ಬೆಸ್ಟ್ ಟೂಲ್.",
        "ಇಂದೇ ಸ್ಟಾರ್ಟ್ ಮಾಡಿ, ವ್ಯತ್ಯಾಸವನ್ನು ನೀವೇ ನೋಡಿ!",
      ],
    },
    fitness: {
      hook: "ಪ್ರತಿದಿನದ ಚಿಕ್ಕ ಪ್ರಯತ್ನವೇ ನಿಮ್ಮನ್ನು ಬಲಿಷ್ಠರನ್ನಾಗಿ ಮಾಡುತ್ತದೆ.",
      cta: "ಇಂದೇ ಜಾಯಿನ್ ಆಗಿ ಮತ್ತು ನಿಮ್ಮ ಫಿಟ್‌ನೆಸ್ ಜರ್ನಿ ಆರಂಭಿಸಿ.",
      beats: [
        "ಪ್ರತಿದಿನದ ಚಿಕ್ಕ ಪ್ರಯತ್ನವೇ ನಿಮ್ಮನ್ನು ಬಲಿಷ್ಠರನ್ನಾಗಿ ಮಾಡುತ್ತದೆ.",
        "ಮೊದಲ ದಿನದಿಂದಲೇ ಹೊಸ ಶಕ್ತಿ ಮತ್ತು ಆತ್ಮವಿಶ್ವಾಸವನ್ನು ಅನುಭವಿಸಿ.",
        "ಸರಿಯಾದ ಗೈಡೆನ್ಸ್, ಶಿಸ್ತುಬದ್ಧ ವರ್ಕೌಟ್ ಮತ್ತು ಸ್ಪಷ್ಟ ಫಲಿತಾಂಶ.",
        "ಯಾವುದೇ ನೆಪವಿಲ್ಲದೆ ನಿಮ್ಮ ಗುರಿಯನ್ನು ತಲುಪಲು ಇದು ಸರಿಯಾದ ಸಮಯ.",
        "ಇಂದೇ ನಿಮ್ಮ ಟ್ರಯಲ್ ಸೆಷನ್ ಬುಕ್ ಮಾಡಿ!",
      ],
    },
    local: {
      hook: "ನಿಮ್ಮ ನಗರದಲ್ಲೇ ನಂಬಿಕಸ್ಥ ಮತ್ತು ಪ್ರೀಮಿಯಂ ಸೇವೆಯನ್ನು ಹುಡುಕುತ್ತಿದ್ದೀರಾ?",
      cta: "ಇಂದೇ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಿ, ಅತ್ಯುತ್ತಮ ಸೇವೆಯನ್ನು ಪಡೆಯಿರಿ.",
      beats: [
        "ನಿಮ್ಮ ನಗರದಲ್ಲೇ ನಂಬಿಕಸ್ಥ ಮತ್ತು ಪ್ರೀಮಿಯಂ ಸೇವೆಯನ್ನು ಹುಡುಕುತ್ತಿದ್ದೀರಾ?",
        "ಅನುಭವಿ ತಜ್ಞರಿಂದ ಪ್ರತಿ ಗ್ರಾಹಕರಿಗೂ ವಿಶೇಷ ಕಾಳಜಿ ಮತ್ತು ಗುಣಮಟ್ಟದ ಸೇವೆ.",
        "ಸ್ವಚ್ಛ, ಆಕರ್ಷಕ ವಾತಾವರಣ ಮತ್ತು ಸಮಯಕ್ಕೆ ಸರಿಯಾದ ಸೇವೆ ನಮ್ಮ ಹೆಗ್ಗುರುತು.",
        "ನೂರಾರು ಸಂತೃಪ್ತ ಗ್ರಾಹಕರು ನಮಗೆ 5-ಸ್ಟಾರ್ ರೇಟಿಂಗ್ ನೀಡಿದ್ದಾರೆ.",
        "ಇಂದೇ ಮೆಸೇಜ್ ಮಾಡಿ ಅಥವಾ ಭೇಟಿ ನೀಡಿ ನಿಮ್ಮ ಸ್ಲಾಟ್ ಕಾಯ್ದಿರಿಸಿ.",
      ],
    },
    peb: {
      hook: "ನಿಮ್ಮ ಫ್ಯಾಕ್ಟರಿ ಅಥವಾ ಗೋದಾಮಿಗೆ ಬಲಿಷ್ಠವಾದ ಪಿಇಬಿ ಸ್ಟೀಲ್ ಬಿಲ್ಡಿಂಗ್ ಬೇಕೇ?",
      cta: "ಉಚಿತ ಕೊಟೇಶನ್ ಮತ್ತು ಸೈಟ್ ಪರಿಶೀಲನೆಗಾಗಿ ಇಂದೇ ಕರೆ ಅಥವಾ ವಾಟ್ಸಾಪ್ ಮಾಡಿ.",
      beats: [
        "ನಿಮ್ಮ ಫ್ಯಾಕ್ಟರಿ ಅಥವಾ ಗೋದಾಮಿಗೆ ಬಲಿಷ್ಠವಾದ ಪಿಇಬಿ ಸ್ಟೀಲ್ ಬಿಲ್ಡಿಂಗ್ ಬೇಕೇ?",
        "ಹೆವಿ ಡ್ಯೂಟಿ ಸ್ಟೀಲ್ ಟ್ರಸ್, ನಿಖರವಾದ ಫ್ಯಾಬ್ರಿಕೇಶನ್ ಮತ್ತು ಲೀಕ್-ಪ್ರೂಫ್ ರೂಫಿಂಗ್.",
        "ಸಾಮಾನ್ಯ ಕಟ್ಟಡಕ್ಕಿಂತ ಶೇಕಡಾ 50 ವೇಗವಾಗಿ ಮತ್ತು ಬಾಳಿಕೆ ಬರುವಂತೆ ನಿರ್ಮಾಣ.",
        "ನಮ್ಮ ಅನುಭವಿ ಪಿಇಬಿ ತಂಡ ಸುರಕ್ಷತೆ ಮತ್ತು ಸಮಯಪಾಲನೆಯೊಂದಿಗೆ ಕೆಲಸ ಪೂರ್ಣಗೊಳಿಸುತ್ತದೆ.",
        "ನಿಮ್ಮ ಪ್ರಾಜೆಕ್ಟ್ ಅಂದಾಜು ಪಡೆಯಲು ಇಂದೇ ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ!",
      ],
    },
    welding: {
      hook: "ದಶಕಗಳ ಕಾಲ ಬಾಳಿಕೆ ಬರುವ ನಿಖರವಾದ ವೆಲ್ಡಿಂಗ್ ಮತ್ತು ಸ್ಟೀಲ್ ಫ್ಯಾಬ್ರಿಕೇಶನ್ ಸೇವೆ!",
      cta: "ಕಸ್ಟಮ್ ಅಳತೆ ಮತ್ತು ತಕ್ಷಣದ ದರಕ್ಕಾಗಿ ಇಂದೇ ನಮ್ಮ ತಂಡಕ್ಕೆ ಕರೆ ಮಾಡಿ.",
      beats: [
        "ದಶಕಗಳ ಕಾಲ ಬಾಳಿಕೆ ಬರುವ ನಿಖರವಾದ ವೆಲ್ಡಿಂಗ್ ಮತ್ತು ಸ್ಟೀಲ್ ಫ್ಯಾಬ್ರಿಕೇಶನ್ ಸೇವೆ!",
        "ಹೆವಿ ಸ್ಟ್ರಕ್ಚರಲ್ ವರ್ಕ್, ಶೆಡ್, ಗೇಟ್ ಮತ್ತು ಸ್ಟೇನ್‌ಲೆಸ್ ಸ್ಟೀಲ್ ಗ್ರಿಲ್ ವಿನ್ಯಾಸ.",
        "ಶುದ್ಧವಾದ ಎಂಐಜಿ, ಟಿಐಜಿ ಮತ್ತು ಆರ್ಕ್ ವೆಲ್ಡಿಂಗ್‌ನೊಂದಿಗೆ ಗಟ್ಟಿಮುಟ್ಟಾದ ಫಿನಿಶಿಂಗ್.",
        "ವಾಣಿಜ್ಯ ಮತ್ತು ಮನೆ ಕೆಲಸಗಳಿಗೆ ನುರಿತ ವೆಲ್ಡರ್‌ಗಳಿಂದ ವೇಗದ ಸೇವೆ.",
        "ಇಂದೇ ಮೆಸೇಜ್ ಮಾಡಿ ಅಥವಾ ಸೈಟ್ ವಿಸಿಟ್ ಬುಕ್ ಮಾಡಿ!",
      ],
    },
    electrician: {
      hook: "ಮನೆ, ಅಂಗಡಿ ಮತ್ತು ಫ್ಯಾಕ್ಟರಿಗಳಿಗೆ ಸುರಕ್ಷಿತ ಹಾಗೂ ಪ್ರಮಾಣಿತ ಎಲೆಕ್ಟ್ರಿಕಲ್ ಸೇವೆ!",
      cta: "ತುರ್ತು ಸೇವೆ ಅಥವಾ ವೈರಿಂಗ್ ಕೆಲಸಕ್ಕಾಗಿ ಇಂದೇ ನಮ್ಮ ಎಲೆಕ್ಟ್ರಿಷಿಯನ್‌ಗೆ ಕರೆ ಮಾಡಿ.",
      beats: [
        "ಮನೆ, ಅಂಗಡಿ ಮತ್ತು ಫ್ಯಾಕ್ಟರಿಗಳಿಗೆ ಸುರಕ್ಷಿತ ಹಾಗೂ ಪ್ರಮಾಣಿತ ಎಲೆಕ್ಟ್ರಿಕಲ್ ಸೇವೆ!",
        "ತ್ರೀ-ಫೇಸ್ ಪ್ಯಾನಲ್ ಬೋರ್ಡ್, ಮೋಟಾರ್ ಕನೆಕ್ಷನ್ ಮತ್ತು ಫಾಲ್ಟ್ ರಿಪೇರಿ ತಜ್ಞತೆ.",
        "ಸುರಕ್ಷಿತ ಅರ್ಥಿಂಗ್, ಕನ್ಸೀಲ್ಡ್ ವೈರಿಂಗ್ ಮತ್ತು ಎಲ್‌ಇಡಿ ಲೈಟಿಂಗ್ ಇನ್‌ಸ್ಟಾಲೇಶನ್.",
        "ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಬರುವ ನಂಬಿಕಸ್ಥ ಮತ್ತು ಅನುಭವಿ ತಂತ್ರಜ್ಞರ ತಂಡ.",
        "ಇಂದೇ ಕರೆ ಮಾಡಿ ನಿಮ್ಮ ಎಲೆಕ್ಟ್ರಿಕಲ್ ಕೆಲಸವನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಮುಗಿಸಿ!",
      ],
    },
    custom: {
      hook: "ಉತ್ತಮ ಗುಣಮಟ್ಟ, ನ್ಯಾಯಯುತ ದರ ಮತ್ತು ಸಮಯಕ್ಕೆ ಸರಿಯಾದ ವೃತ್ತಿಪರ ಸೇವೆ!",
      cta: "ಉಚಿತ ಮಾಹಿತಿ ಮತ್ತು ಕೊಟೇಶನ್‌ಗಾಗಿ ಇಂದೇ ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ.",
      beats: [
        "ಉತ್ತಮ ಗುಣಮಟ್ಟ, ನ್ಯಾಯಯುತ ದರ ಮತ್ತು ಸಮಯಕ್ಕೆ ಸರಿಯಾದ ವೃತ್ತಿಪರ ಸೇವೆ!",
        "ಪ್ರತಿ ಕೆಲಸವನ್ನು ಶ್ರದ್ಧೆ ಮತ್ತು ನಿಖರತೆಯಿಂದ ಪೂರ್ಣಗೊಳಿಸುವ ನುರಿತ ತಂಡ.",
        "ದೀರ್ಘಕಾಲ ಬಾಳಿಕೆ ಬರುವ ಮೆಟೀರಿಯಲ್ ಮತ್ತು ಆಧುನಿಕ ಉಪಕರಣಗಳ ಬಳಕೆ.",
        "ನಿಮ್ಮ ನಗರದಲ್ಲಿ ಸಾವಿರಾರು ಗ್ರಾಹಕರ ನಂಬಿಕೆ ಗಳಿಸಿದ ವಿಶ್ವಾಸಾರ್ಹ ಸೇವೆ.",
        "ಇಂದೇ ಕರೆ ಮಾಡಿ ಅಥವಾ ವಾಟ್ಸಾಪ್ ಮಾಡಿ ನಿಮ್ಮ ಪ್ರಾಜೆಕ್ಟ್ ಆರಂಭಿಸಿ!",
      ],
    },
  },
  hi: {
    ecommerce: {
      hook: "स्क्रॉल करना बंद कीजिए — यही वो प्रीमियम प्रोडक्ट है जिसकी हर कोई बात कर रहा है!",
      cta: "अभी बायो में दिए लिंक पर क्लिक करें और स्टॉक खत्म होने से पहले ऑर्डर करें।",
      beats: [
        "स्क्रॉल करना बंद कीजिए — यही वो प्रीमियम प्रोडक्ट है जिसकी हर कोई बात कर रहा है!",
        "इसकी हर डिटेल में शानदार क्वालिटी और लक्ज़री फिनिश साफ दिखाई देती है।",
        "आपका समय बचाने और रोज़मर्रा के अनुभव को बेहतर बनाने के लिए खास डिज़ाइन किया गया है।",
        "हज़ारों क्रिएटर्स और ग्राहक पहले ही इसे अपनी पसंद बना चुके हैं।",
        "स्टॉक खत्म होने से पहले अभी ऑर्डर करें और लॉन्च ऑफर का फायदा उठाएं।",
      ],
    },
    fashion: {
      hook: "असली स्टाइल वो है जो बिना कुछ कहे ही पूरी महफ़िल का ध्यान खींच ले।",
      cta: "आज ही नया कलेक्शन देखें — लिमिटेड पीस ही उपलब्ध हैं।",
      beats: [
        "असली स्टाइल वो है जो बिना कुछ कहे ही पूरी महफ़िल का ध्यान खींच ले।",
        "बेहतरीन फैब्रिक, बारीक कारीगरी और एक टाइमलेस प्रीमियम लुक।",
        "चाहे दिन की मीटिंग हो या शाम का खास इवेंट, हर पल में आप अलग दिखेंगे।",
        "यह सिर्फ कपड़ा नहीं, आपके कॉन्फिडेंस और पहचान की चमक है।",
        "अभी शॉप करें और इस एक्सक्लूसिव कलेक्शन को अपना बनाएं।",
      ],
    },
    food: {
      hook: "इसकी एक झलक ही आपकी भूख जगाने के लिए काफी है!",
      cta: "आज ही हमारे यहाँ आएं या मिनटों में ताज़ा ऑर्डर घर मंगवाएं।",
      beats: [
        "इसकी एक झलक ही आपकी भूख जगाने के लिए काफी है!",
        "ताज़ा सामग्री और खास मसालों के साथ हर डिश प्यार से तैयार की जाती है।",
        "पहला बाइट लेते ही स्वाद और खुशबू का जादू दिल जीत लेता है।",
        "दोस्तों और परिवार के साथ यादगार शाम बिताने की सबसे बेहतरीन जगह।",
        "अभी विज़िट करें या ऑनलाइन ऑर्डर करके ताज़ा स्वाद चखें!",
      ],
    },
    realestate: {
      hook: "सोचिए, हर सुबह रोशनी और सुकून से भरे अपने सपनों के घर में जागना कैसा होगा।",
      cta: "आज ही प्राइवेट साइट विज़िट बुक करें और अपने नए पते से मिलें।",
      beats: [
        "सोचिए, हर सुबह रोशनी और सुकून से भरे अपने सपनों के घर में जागना कैसा होगा।",
        "विशाल स्पेस, मॉडर्न इंटीरियर और हर कोने में प्रीमियम डिज़ाइन की झलक।",
        "शहर के सबसे प्राइम लोकेशन में जहाँ हर सुविधा बस कुछ ही मिनट दूर है।",
        "आपके परिवार के सुकून और भविष्य के लिए एक समझदार और सुरक्षित निवेश।",
        "सीमित यूनिट्स बची हैं — आज ही अपना टूर शेड्यूल करें।",
      ],
    },
    tech: {
      hook: "जो काम पहले घंटों लेता था, अब कुछ ही सेकंड में प्रोफेशनल अंदाज़ में पूरा होता है।",
      cta: "आज ही फ्री ट्राई करें और अपने काम की रफ़्तार दोगुनी करें।",
      beats: [
        "जो काम पहले घंटों लेता था, अब कुछ ही सेकंड में प्रोफेशनल अंदाज़ में पूरा होता है।",
        "स्मार्ट एआई और सुपर-फास्ट इंटरफ़ेस अब एक साथ आपके हाथ में हैं।",
        "अपने आइडिया को बिना किसी झंझट के वायरल क्वालिटी रिज़ल्ट में बदलें।",
        "आज के तेज़ क्रिएटर्स और बिज़नेस के लिए खास तौर पर बनाया गया प्लेटफॉर्म।",
        "अभी शुरू करें और खुद फर्क महसूस करें!",
      ],
    },
    fitness: {
      hook: "बदलाव तब शुरू होता है जब आप आज रुकने से इनकार कर देते हैं।",
      cta: "आज ही जुड़ें और अपने सबसे फिट महीने की शुरुआत करें।",
      beats: [
        "बदलाव तब शुरू होता है जब आप आज रुकने से इनकार कर देते हैं।",
        "पहले ही सेशन से नई ऊर्जा और आत्मविश्वास को अपने अंदर महसूस करें।",
        "सही गाइडेंस, स्मार्ट वर्कआउट और हर हफ्ते दिखने वाला असली रिज़ल्ट।",
        "कोई बहाना नहीं — बस लगातार मेहनत और बेहतर सेहत की ओर कदम।",
        "अभी अपना स्टार्टर पास बुक करें और ट्रांसफॉर्मेशन शुरू करें!",
      ],
    },
    local: {
      hook: "क्या आप अपने शहर में ऐसी सर्विस ढूंढ रहे हैं जिस पर आँख बंद करके भरोसा कर सकें?",
      cta: "आज ही अपॉइंटमेंट बुक करें और फाइव-स्टार अनुभव पाएं।",
      beats: [
        "क्या आप अपने शहर में ऐसी सर्विस ढूंढ रहे हैं जिस पर आँख बंद करके भरोसा कर सकें?",
        "हमारे अनुभवी विशेषज्ञ हर छोटे काम को पूरी लगन और सफ़ाई से करते हैं।",
        "आरामदायक माहौल और समय पर डिलीवरी हमारी सबसे बड़ी पहचान है।",
        "सैकड़ों खुश ग्राहकों ने हमें 5-स्टार रेटिंग के साथ अपना भरोसा दिया है।",
        "आज ही कॉल या मैसेज करें और अपना स्लॉट कन्फर्म करें।",
      ],
    },
    peb: {
      hook: "क्या आपको अपने गोदाम या फैक्ट्री के लिए मज़बूत पीईबी स्टील शेड बनवाना है?",
      cta: "फ्री साइट विज़िट और सटीक कोटेशन के लिए आज ही कॉल या व्हाट्सएप करें।",
      beats: [
        "क्या आपको अपने गोदाम या फैक्ट्री के लिए मज़बूत पीईबी स्टील शेड बनवाना है?",
        "हैवी-लोड स्टील कॉलम, सटीक ट्रस डिज़ाइन और वाटरप्रूफ रूफिंग की गारंटी।",
        "सामान्य निर्माण से 50% तेज़ और भूकंप-रोधी मज़बूत स्टील स्ट्रक्चर।",
        "हमारी अनुभवी पीईबी टीम फैब्रिकेशन से लेकर इरेक्शन तक पूरा काम संभालती है।",
        "तुरंत एस्टिमेट पाने के लिए आज ही हमारी इंजीनियरिंग टीम से संपर्क करें!",
      ],
    },
    welding: {
      hook: "दशकों तक चलने वाली मज़बूत वेल्डिंग और कस्टम मेटल फैब्रिकेशन सेवा!",
      cta: "ऑन-साइट वेल्डिंग या फैब्रिकेशन ऑर्डर के लिए अभी कॉल करें।",
      beats: [
        "दशकों तक चलने वाली मज़बूत वेल्डिंग और कस्टम मेटल फैब्रिकेशन सेवा!",
        "इंडस्ट्रियल शेड, हैवी गेट, ग्रिल, रेलिंग और स्ट्रक्चरल स्टील का पूरा काम।",
        "एमआईजी, टिग और आर्क वेल्डिंग के साथ साफ-सुथरी और टिकाऊ फिनिशिंग।",
        "अनुभवी वेल्डर जो समय पर और बजट के अंदर बेहतरीन काम देते हैं।",
        "आज ही फ्री माप और कोटेशन के लिए हमें मैसेज या कॉल करें!",
      ],
    },
    electrician: {
      hook: "घर, दुकान और फैक्ट्री के लिए सुरक्षित और सर्टिफाइड इलेक्ट्रिशियन सर्विस!",
      cta: "तुरंत इलेक्ट्रिकल जांच या वायरिंग काम के लिए अभी कॉल करें।",
      beats: [
        "घर, दुकान और फैक्ट्री के लिए सुरक्षित और सर्टिफाइड इलेक्ट्रिशियन सर्विस!",
        "थ्री-फेज़ पैनल वायरिंग, इंडस्ट्रियल मशीन सेटअप और फॉल्ट रिपेयर।",
        "प्रॉपर अर्थिंग सुरक्षा, कंसील्ड वायरिंग और एलईडी सोलर फिटिंग।",
        "भरोसेमंद और लाइसेंस प्राप्त टेक्नीशियन जो समय पर काम पूरा करते हैं।",
        "आज ही कॉल करें और अपने प्रोजेक्ट की पूरी सुरक्षा सुनिश्चित करें!",
      ],
    },
    custom: {
      hook: "भरोसेमंद कारीगरी, सही कीमत और समय पर पूरा होने वाला काम!",
      cta: "फ्री सलाह और तुरंत कोटेशन के लिए आज ही संपर्क करें।",
      beats: [
        "भरोसेमंद कारीगरी, सही कीमत और समय पर पूरा होने वाला काम!",
        "हमारे अनुभवी कारीगर हर प्रोजेक्ट को पूरी सफ़ाई और ज़िम्मेदारी से करते हैं।",
        "मज़बूत मटेरियल और आधुनिक मशीनों से लंबे समय तक टिकने वाला काम।",
        "आपके शहर में सैकड़ों संतुष्ट ग्राहकों का भरोसा हमारी पहचान है।",
        "आज ही कॉल या व्हाट्सएप करें और अपना काम शुरू करवाएं!",
      ],
    },
  },
  ta: {
    ecommerce: {
      hook: "ஸ்க்ரோல் செய்வதை நிறுத்துங்கள் — இப்போது அனைவரும் பேசும் பிரீமியம் தயாரிப்பு இதுதான்!",
      cta: "இப்போதே பயோ லிங்கை கிளிக் செய்து ஸ்டாக் முடியும் முன் ஆர்டர் செய்யுங்கள்.",
      beats: [
        "ஸ்க்ரோல் செய்வதை நிறுத்துங்கள் — இப்போது அனைவரும் பேசும் பிரீமியம் தயாரிப்பு இதுதான்!",
        "ஒவ்வொரு நுணுக்கத்திலும் உயர்ந்த தரமும் நேர்த்தியான வடிவமைப்பும் தெரிகிறது.",
        "உங்கள் நேரத்தை மிச்சப்படுத்தி தினசரி வாழ்வை எளிதாக்க உருவாக்கப்பட்டது.",
        "ஆயிரக்கணக்கான வாடிக்கையாளர்கள் ஏற்கனவே இதன் தரத்தை விரும்புகிறார்கள்.",
        "தள்ளுபடி சலுகை முடியும் முன் இன்றே உங்கள் ஆர்டரை பதிவு செய்யுங்கள்!",
      ],
    },
    fashion: {
      hook: "உண்மையான ஸ்டைல் பேசாமலே அனைவரின் கவனத்தையும் ஈர்க்கும்.",
      cta: "புதிய கலெக்‌ஷனை இன்றே பாருங்கள் — குறைந்த அளவே கையிருப்பில் உள்ளது.",
      beats: [
        "உண்மையான ஸ்டைல் பேசாமலே அனைவரின் கவனத்தையும் ஈர்க்கும்.",
        "மென்மையான துணி, துல்லியமான தையல் மற்றும் பிரீமியம் தோற்றம்.",
        "சாதாரண நாளாக இருந்தாலும் சிறப்பு விழாவாக இருந்தாலும் தனித்துவமாகத் திகழுங்கள்.",
        "காலம் கடந்தும் நிற்கும் நேர்த்தியான கைவண்ணம் ஒவ்வொரு உடையிலும் உள்ளது.",
        "இன்றே உங்கள் விருப்பமான ஸ்டைலை தேர்வு செய்யுங்கள்!",
      ],
    },
    food: {
      hook: "இந்த சுவையான காட்சியைப் பார்த்தாலே போதும் — உடனே சாப்பிடத் தோன்றும்!",
      cta: "இன்றே நேரில் வாருங்கள் அல்லது நிமிடங்களில் ஆன்லைனில் ஆர்டர் செய்யுங்கள்.",
      beats: [
        "இந்த சுவையான காட்சியைப் பார்த்தாலே போதும் — உடனே சாப்பிடத் தோன்றும்!",
        "புதிய பொருட்களும் தனித்துவமான மசாலாக்களும் சேர்த்து அன்புடன் சமைக்கப்படுகிறது.",
        "முதல் வாய் சுவையிலேயே மறக்க முடியாத மணமும் ருசியும் கிடைக்கும்.",
        "நண்பர்கள் மற்றும் குடும்பத்துடன் மகிழ்ச்சியாக நேரத்தை செலவிட சிறந்த இடம்.",
        "இன்றே வாருங்கள் அல்லது வீட்டிலிருந்தே சூடாக ஆர்டர் செய்யுங்கள்!",
      ],
    },
    realestate: {
      hook: "அமைதியும் இயற்கை ஒளியும் நிறைந்த உங்கள் கனவு இல்லத்தை கற்பனை செய்து பாருங்கள்.",
      cta: "இன்றே நேரடி பார்வையை முன்பதிவு செய்து உங்கள் புதிய வீட்டைப் பாருங்கள்.",
      beats: [
        "அமைதியும் இயற்கை ஒளியும் நிறைந்த உங்கள் கனவு இல்லத்தை கற்பனை செய்து பாருங்கள்.",
        "விசாலமான அறைகள், நவீன உள் அலங்காரம் மற்றும் சிறந்த காற்றோட்டம்.",
        "நகரின் முக்கிய இடங்களுக்கு அருகில் அனைத்து வசதிகளும் கொண்ட இடம்.",
        "உங்கள் குடும்பத்தின் எதிர்காலத்திற்கான பாதுகாப்பான மற்றும் மதிப்புமிக்க முதலீடு.",
        "சிறப்பு சலுகைக்கு இன்றே எங்களை தொடர்பு கொள்ளுங்கள்!",
      ],
    },
    tech: {
      hook: "மணிநேரம் எடுத்த வேலைகள் இனி சில நொடிகளில் துல்லியமாக முடியும்.",
      cta: "இன்றே இலவசமாக முயற்சி செய்து உங்கள் வேகத்தை அதிகரியுங்கள்.",
      beats: [
        "மணிநேரம் எடுத்த வேலைகள் இனி சில நொடிகளில் துல்லியமாக முடியும்.",
        "புத்திசாலித்தனமான ஏஐ தொழில்நுட்பமும் எளிய வடிவமைப்பும் இணைந்துள்ளன.",
        "உங்கள் எண்ணங்களை நொடிகளில் தரமான வீடியோவாக மாற்றி வெளியிடுங்கள்.",
        "வேகமாக வளரும் கிரியேட்டர்கள் மற்றும் வணிகங்களுக்கான சிறந்த தளம்.",
        "இப்போதே தொடங்குங்கள், வித்தியாசத்தை நீங்களே பாருங்கள்!",
      ],
    },
    fitness: {
      hook: "தினசரி சிறு முயற்சிதான் உங்களை வலிமையானவராக மாற்றும்.",
      cta: "இன்றே இணைந்து உங்கள் ஆரோக்கிய பயணத்தைத் தொடங்குங்கள்.",
      beats: [
        "தினசரி சிறு முயற்சிதான் உங்களை வலிமையானவராக மாற்றும்.",
        "முதல் நாளிலிருந்தே புதிய உற்சாகத்தையும் தன்னம்பிக்கையையும் உணருங்கள்.",
        "சரியான பயிற்சி, தெளிவான திட்டம் மற்றும் வாரம் தோறும் தெரியும் முன்னேற்றம்.",
        "எந்தத் தாமதமும் இன்றி உங்கள் இலக்கை நோக்கி முன்னேற இதுவே சரியான நேரம்.",
        "இன்றே உங்கள் இலவச சோதனைப் பயிற்சியை முன்பதிவு செய்யுங்கள்!",
      ],
    },
    local: {
      hook: "உங்கள் நகரத்திலேயே நம்பகமான உயர்தர சேவையைத் தேடுகிறீர்களா?",
      cta: "இன்றே முன்பதிவு செய்து ஐந்து நட்சத்திர சேவையைப் பெறுங்கள்.",
      beats: [
        "உங்கள் நகரத்திலேயே நம்பகமான உயர்தர சேவையைத் தேடுகிறீர்களா?",
        "அனுபவம் வாய்ந்த நிபுணர்கள் ஒவ்வொரு சேவையையும் கவனத்துடன் செய்கிறார்கள்.",
        "சுத்தமான சூழலும் நேரந்தவறாத சேவையும் எங்களின் தனிச்சிறப்பு.",
        "நூற்றுக்கணக்கான மகிழ்ச்சியான வாடிக்கையாளர்கள் எங்களைப் பாராட்டியுள்ளனர்.",
        "இன்றே எங்களுக்கு செய்தி அனுப்பி உங்கள் நேரத்தை முன்பதிவு செய்யுங்கள்!",
      ],
    },
    peb: {
      hook: "உங்கள் தொழிற்சாலை அல்லது குடோனுக்கு வலிமையான பிஇபி ஸ்டீல் கட்டிடம் தேவையா?",
      cta: "இலவச மதிப்பீடு மற்றும் தள ஆய்வுக்கு இன்றே அழைக்கவும் அல்லது வாட்ஸ்அப் செய்யவும்.",
      beats: [
        "உங்கள் தொழிற்சாலை அல்லது குடோனுக்கு வலிமையான பிஇபி ஸ்டீல் கட்டிடம் தேவையா?",
        "உறுதியான ஸ்டீல் பீம்கள், துல்லியமான வடிவமைப்பு மற்றும் மழைநீர் புகாத கூரை.",
        "சாதாரண கட்டிடங்களை விட 50% விரைவாகவும் உறுதியாகவும் கட்டி முடிக்கப்படும்.",
        "எங்கள் அனுபவம் வாய்ந்த பிஇபி குழு பாதுகாப்பாக முழு பணியையும் செய்கிறது.",
        "உங்கள் திட்ட மதிப்பீட்டைப் பெற இன்றே எங்களைத் தொடர்பு கொள்ளுங்கள்!",
      ],
    },
    welding: {
      hook: "பல ஆண்டுகள் உறுதியுடன் நிற்கும் துல்லியமான வெல்டிங் மற்றும் ஸ்டீல் வேலைப்பாடு!",
      cta: "தள அளவீடு மற்றும் உடனடி விலைக்கு இன்றே எங்கள் குழுவை அழையுங்கள்.",
      beats: [
        "பல ஆண்டுகள் உறுதியுடன் நிற்கும் துல்லியமான வெல்டிங் மற்றும் ஸ்டீல் வேலைப்பாடு!",
        "தொழிற்சாலை ஷெட், கேட், கிரில் மற்றும் ஸ்டெயின்லெஸ் ஸ்டீல் கைப்பிடிகள்.",
        "எம்ஐஜி, டிக் மற்றும் ஆர்க் வெல்டிங் மூலம் நேர்த்தியான உறுதியான ஃபினிஷிங்.",
        "தொழில் மற்றும் வீட்டுத் தேவைகளுக்கு விரைவான நம்பகமான சேவை.",
        "இன்றே செய்தி அனுப்புங்கள் அல்லது எங்களை அழைத்து வேலையைத் தொடங்குங்கள்!",
      ],
    },
    electrician: {
      hook: "வீடு, கடை மற்றும் தொழிற்சாலைகளுக்கு பாதுகாப்பான எலக்ட்ரீஷியன் சேவை!",
      cta: "அவசர பழுது நீக்கம் அல்லது வயரிங் வேலைக்கு இப்போதே அழைக்கவும்.",
      beats: [
        "வீடு, கடை மற்றும் தொழிற்சாலைகளுக்கு பாதுகாப்பான எலக்ட்ரீஷியன் சேவை!",
        "திரீ-பேஸ் பேனல் வயரிங், மோட்டார் இணைப்பு மற்றும் பழுது நீக்கும் நிபுணர்கள்.",
        "சரியான எர்த்திங் பாதுகாப்பு, கன்சீல்டு வயரிங் மற்றும் எல்இடி விளக்குகள்.",
        "நேரம் தவறாமல் வந்து பாதுகாப்பு விதிகளுடன் பணிபுரியும் நம்பகமான குழு.",
        "இன்றே அழைத்து உங்கள் மின்சாரப் பணிகளை பாதுகாப்பாக முடியுங்கள்!",
      ],
    },
    custom: {
      hook: "நம்பகமான கைவண்ணம், நியாயமான விலை மற்றும் குறித்த நேரத்தில் சேவை!",
      cta: "இலவச ஆலோசனை மற்றும் மதிப்பீட்டுக்கு இன்றே தொடர்பு கொள்ளுங்கள்.",
      beats: [
        "நம்பகமான கைவண்ணம், நியாயமான விலை மற்றும் குறித்த நேரத்தில் சேவை!",
        "ஒவ்வொரு பணியையும் கவனத்துடனும் தரத்துடனும் செய்யும் அனுபவமிக்க குழு.",
        "நீண்ட காலம் நீடிக்கும் தரமான பொருட்கள் மற்றும் நவீன கருவிகள்.",
        "உங்கள் பகுதியில் உள்ள வாடிக்கையாளர்களின் முழு நம்பிக்கையைப் பெற்ற சேவை.",
        "இன்றே அழைக்கவும் அல்லது வாட்ஸ்அப் செய்து உங்கள் பணியைத் தொடங்குங்கள்!",
      ],
    },
  },
  ur: {
    ecommerce: {
      hook: "اسکرول کرنا روکیں — یہ وہ پریمیم پروڈکٹ ہے جس کی آج ہر طرف دھوم ہے!",
      cta: "ابھی بائیو میں موجود لنک پر کلک کریں اور اسٹاک ختم ہونے سے پہلے آرڈر کریں۔",
      beats: [
        "اسکرول کرنا روکیں — یہ وہ پریمیم پروڈکٹ ہے جس کی آج ہر طرف دھوم ہے!",
        "اس کی ہر تفصیل میں اعلیٰ معیار اور شاندار فنشنگ صاف نظر آتی ہے۔",
        "آپ کا وقت بچانے اور روزمرہ زندگی کو آسان بنانے کے لیے خاص ڈیزائن کیا گیا ہے۔",
        "ہزاروں صارفین اور کری ایٹرز پہلے ہی اس پر بھرپور اعتماد کرتے ہیں۔",
        "اسٹاک ختم ہونے سے پہلے ابھی آرڈر کریں اور خاص لانچ آفر حاصل کریں!",
      ],
    },
    fashion: {
      hook: "اصل اسٹائل وہ ہے جو بغیر کچھ کہے ہر نظر کو اپنی طرف کھینچ لے۔",
      cta: "آج ہی نیا کلیکشن دیکھیں — محدود پیسز دستیاب ہیں۔",
      beats: [
        "اصل اسٹائل وہ ہے جو بغیر کچھ کہے ہر نظر کو اپنی طرف کھینچ لے۔",
        "بہترین فیبرک، نفاست بھری سلائی اور ایک لازوال پریمیم لک۔",
        "دن کی مصروفیات ہوں یا شام کی خاص تقریب، ہر لمحے منفرد نظر آئیں۔",
        "یہ صرف لباس نہیں بلکہ آپ کے اعتماد اور پہچان کی عکاسی ہے۔",
        "ابھی شاپنگ کریں اور اس خصوصی کلیکشن کو اپنا بنائیں۔",
      ],
    },
    food: {
      hook: "اس تازہ ڈش کی ایک جھلک ہی آپ کی بھوک بڑھانے کے لیے کافی ہے!",
      cta: "آج ہی تشریف لائیں یا چند منٹوں میں گرما گرم آرڈر منگوائیں۔",
      beats: [
        "اس تازہ ڈش کی ایک جھلک ہی آپ کی بھوک بڑھانے کے لیے کافی ہے!",
        "خالص اجزاء اور خاص مصالحوں کے ساتھ ہر ڈش تازہ تیار کی جاتی ہے۔",
        "پہلے ہی نوالے میں لاجواب خوشبو اور منفرد ذائقہ دل جیت لیتا ہے۔",
        "دوستوں اور اہلِ خانہ کے ساتھ خوشگوار وقت گزارنے کی بہترین جگہ۔",
        "ابھی وزٹ کریں یا آن لائن آرڈر کر کے تازہ ذائقے کا لطف اٹھائیں!",
      ],
    },
    realestate: {
      hook: "تصور کریں ہر صبح روشنی اور سکون سے بھرے اپنے خوابوں کے گھر میں جاگنا کیسا ہوگا۔",
      cta: "آج ہی پرائیویٹ وزٹ بک کریں اور اپنے نئے پتے کا انتخاب کریں۔",
      beats: [
        "تصور کریں ہر صبح روشنی اور سکون سے بھرے اپنے خوابوں کے گھر میں جاگنا کیسا ہوگا۔",
        "کشادہ کمرے، جدید انٹیریئر اور ہر کونے میں پریمیم ڈیزائن کی جھلک۔",
        "شہر کے بہترین مقام پر جہاں ہر سہولت چند منٹ کی دوری پر ہے۔",
        "آپ کے خاندان کے آرام اور مستقبل کے لیے ایک محفوظ اور منافع بخش سرمایہ کاری۔",
        "محدود یونٹس باقی ہیں — آج ہی اپنا ٹور بک کروائیں!",
      ],
    },
    tech: {
      hook: "جو کام پہلے گھنٹوں لیتا تھا، اب چند سیکنڈ میں پروفیشنل انداز میں مکمل ہوتا ہے۔",
      cta: "آج ہی مفت آزمائیں اور اپنے کام کی رفتار کو کئی گنا بڑھائیں۔",
      beats: [
        "جو کام پہلے گھنٹوں لیتا تھا، اب چند سیکنڈ میں پروفیشنل انداز میں مکمل ہوتا ہے۔",
        "اسمارٹ اے آئی اور تیز رفتار انٹرفیس اب ایک ساتھ آپ کے ہاتھ میں ہیں۔",
        "اپنے آئیڈیاز کو بغیر کسی جھنجھٹ کے شاندار ویڈیو اور رزلٹ میں بدلیں۔",
        "آج کے جدید کری ایٹرز اور کاروباروں کے لیے خاص طور پر تیار کیا گیا۔",
        "ابھی شروع کریں اور خود فرق محسوس کریں!",
      ],
    },
    fitness: {
      hook: "تبدیلی تب آتی ہے جب آپ آج رکنے سے انکار کر دیتے ہیں۔",
      cta: "آج ہی جوائن کریں اور اپنے سب سے مضبوط مہینے کا آغاز کریں۔",
      beats: [
        "تبدیلی تب آتی ہے جب آپ آج رکنے سے انکار کر دیتے ہیں۔",
        "پہلے ہی سیشن سے نئی توانائی اور خود اعتمادی کو محسوس کریں۔",
        "درست رہنمائی، منظم ورزش اور ہر ہفتے نظر آنے والے حقیقی نتائج۔",
        "کوئی بہانہ نہیں — بس مستقل مزاجی اور بہتر صحت کی طرف قدم۔",
        "ابھی اپنا ٹرائل پاس بک کریں اور تبدیلی کا سفر شروع کریں!",
      ],
    },
    local: {
      hook: "کیا آپ اپنے شہر میں ایسی سروس تلاش کر رہے ہیں جس پر پورا بھروسہ کیا جا سکے؟",
      cta: "آج ہی اپائنٹمنٹ بک کریں اور فائیو اسٹار معیار کا تجربہ کریں۔",
      beats: [
        "کیا آپ اپنے شہر میں ایسی سروس تلاش کر رہے ہیں جس پر پورا بھروسہ کیا جا سکے؟",
        "ہمارے ماہرین ہر کام کو پوری توجہ، صفائی اور لگن کے ساتھ انجام دیتے ہیں۔",
        "پرسکون ماحول اور وقت کی پابندی ہماری سب سے بڑی پہچان ہے۔",
        "سینکڑوں مطمئن صارفین نے ہمیں فائیو اسٹار ریٹنگ سے نوازا ہے۔",
        "آج ہی میسج کریں یا تشریف لا کر اپنا وقت محفوظ کروائیں!",
      ],
    },
    peb: {
      hook: "کیا آپ اپنی فیکٹری یا گودام کے لیے مضبوط پی ای بی اسٹیل بلڈنگ بنوانا چاہتے ہیں؟",
      cta: "مفت سائٹ وزٹ اور مکمل کوٹیشن کے لیے آج ہی کال یا واٹس ایپ کریں۔",
      beats: [
        "کیا آپ اپنی فیکٹری یا گودام کے لیے مضبوط پی ای بی اسٹیل بلڈنگ بنوانا چاہتے ہیں؟",
        "ہیوی اسٹیل کالمز، مضبوط ٹرسز اور واٹر پروف روفنگ کی مکمل گارنٹی۔",
        "عام تعمیر کے مقابلے میں پچاس فیصد زیادہ تیز اور پائیدار اسٹیل اسٹرکچر۔",
        "ہماری تجربہ کار پی ای بی ٹیم فیبریکیشن سے لے کر مکمل تنصیب تک کام کرتی ہے۔",
        "فوری تخمینہ حاصل کرنے کے لیے آج ہی ہماری ٹیم سے رابطہ کریں!",
      ],
    },
    welding: {
      hook: "دہائیوں تک چلنے والی معیاری ویلڈنگ اور کسٹم اسٹیل فیبریکیشن سروس!",
      cta: "آن سائٹ ویلڈنگ یا فیبریکیشن آرڈر کے لیے ابھی کال کریں۔",
      beats: [
        "دہائیوں تک چلنے والی معیاری ویلڈنگ اور کسٹم اسٹیل فیبریکیشن سروس!",
        "انڈسٹریل شیڈ، مضبوط گیٹ، گرل، ریلنگ اور اسٹینلیس اسٹیل کا مکمل کام۔",
        "صاف ستھری ایم آئی جی، ٹگ اور آرک ویلڈنگ کے ساتھ شاندار فنشنگ۔",
        "تجارتی اور گھریلو منصوبوں کے لیے ماہر ویلڈرز کی تیز رفتار سروس۔",
        "آج ہی مفت پیمائش اور کوٹیشن کے لیے ہمیں میسج یا کال کریں!",
      ],
    },
    electrician: {
      hook: "گھر، دکان اور فیکٹری کے لیے محفوظ اور مستند الیکٹریشن سروس!",
      cta: "فوری الیکٹریکل چیک اپ یا وائرنگ کے کام کے لیے ابھی رابطہ کریں۔",
      beats: [
        "گھر، دکان اور فیکٹری کے لیے محفوظ اور مستند الیکٹریشن سروس!",
        "تھری فیز پینل وائرنگ، انڈسٹریل مشین سیٹ اپ اور فالٹ ریپیئرنگ۔",
        "مکمل ارتھنگ تحفظ، کنسیلڈ وائرنگ اور جدید ایل ای ڈی فٹنگ۔",
        "وقت کے پابند اور لائسنس یافتہ ٹیکنیشنز جو حفاظتی اصولوں پر عمل کرتے ہیں۔",
        "آج ہی کال کریں اور اپنے پروجیکٹ کی مکمل حفاظت یقینی بنائیں!",
      ],
    },
    custom: {
      hook: "قابلِ اعتماد مہارت، مناسب قیمت اور وقت پر مکمل ہونے والا معیاری کام!",
      cta: "مفت مشورے اور فوری کوٹیشن کے لیے آج ہی رابطہ کریں۔",
      beats: [
        "قابلِ اعتماد مہارت، مناسب قیمت اور وقت پر مکمل ہونے والا معیاری کام!",
        "ہمارے ماہر کاریگر ہر کام کو پوری صفائی اور ذمہ داری سے مکمل کرتے ہیں۔",
        "مضبوط میٹریل اور جدید اوزاروں کے ساتھ دیرپا اور بہترین نتائج۔",
        "آپ کے شہر میں سینکڑوں مطمئن کلائنٹس کا اعتماد ہماری پہچان ہے۔",
        "آج ہی کال یا واٹس ایپ کریں اور اپنا کام شروع کروائیں!",
      ],
    },
  },
};

const MOTION_CYCLE: MotionPreset[] = [
  "ken-burns-in",
  "pan-right",
  "pulse-action",
  "pan-left",
  "ken-burns-out",
];

const TRANSITION_CYCLE: TransitionPreset[] = [
  "crossfade",
  "whip-zoom",
  "gold-flash",
  "slide-left",
  "crossfade",
];

export const LUXURY_TEMPLATES: LuxuryAgencyTemplate[] = [
  {
    id: "peb-industrial",
    name: "PEB Steel & Industrial",
    subtitle: "Bold industrial grade · Lower-third specs · Broadcast voice",
    category: "peb",
    colorGrade: "studio-clean",
    captionStyle: "hormozi-pop",
    musicMood: "cinematic-pulse",
    tonePreset: "podcast-crisp",
    transition: "whip-zoom",
    letterbox: true,
    badgeText: "PEB EXPERTS",
  },
  {
    id: "welding-fab",
    name: "Welding & Steel Fabrication",
    subtitle: "Warm spark contrast · Heavy action · Bold captions",
    category: "welding",
    colorGrade: "warm-film",
    captionStyle: "hormozi-pop",
    musicMood: "reels-upbeat",
    tonePreset: "cinematic-deep",
    transition: "gold-flash",
    letterbox: false,
    badgeText: "HEAVY DUTY",
  },
  {
    id: "electrician-mep",
    name: "Electrician & MEP 24/7",
    subtitle: "Cyber clarity · Neon pill captions · Fast crisp voice",
    category: "electrician",
    colorGrade: "cyber-neon",
    captionStyle: "neon-pill",
    musicMood: "cinematic-pulse",
    tonePreset: "viral-reels",
    transition: "slide-left",
    letterbox: false,
    badgeText: "24/7 CERTIFIED",
  },
  {
    id: "luxe-jewel",
    name: "Luxury Jewellery & Watch",
    subtitle: "Gold grade · Serif titles · Cinema bars",
    category: "fashion",
    colorGrade: "luxury-gold",
    captionStyle: "luxury-serif",
    musicMood: "luxury-ambient",
    tonePreset: "luxury-promo",
    transition: "gold-flash",
    letterbox: true,
    badgeText: "SIGNATURE EDITION",
  },
  {
    id: "viral-drop",
    name: "Viral Product Drop",
    subtitle: "Hormozi captions · Fast whip-zooms · Upbeat",
    category: "ecommerce",
    colorGrade: "studio-clean",
    captionStyle: "hormozi-pop",
    musicMood: "reels-upbeat",
    tonePreset: "viral-reels",
    transition: "whip-zoom",
    letterbox: false,
    badgeText: "TRENDING NOW",
  },
  {
    id: "gourmet-reel",
    name: "Cafe & Food Craving",
    subtitle: "Warm cinema · Rich saturation · Story voice",
    category: "food",
    colorGrade: "warm-film",
    captionStyle: "hormozi-pop",
    musicMood: "luxury-ambient",
    tonePreset: "warm-story",
    transition: "crossfade",
    letterbox: false,
    badgeText: "FRESH DAILY",
  },
  {
    id: "arch-estate",
    name: "Luxury Real Estate",
    subtitle: "Anamorphic letterbox · Deep cinematic voice",
    category: "realestate",
    colorGrade: "luxury-gold",
    captionStyle: "luxury-serif",
    musicMood: "cinematic-pulse",
    tonePreset: "cinematic-deep",
    transition: "crossfade",
    letterbox: true,
    badgeText: "PRIVATE TOUR",
  },
  {
    id: "cyber-tech",
    name: "Tech & SaaS Launch",
    subtitle: "Cyber neon · Neon pill captions · Crisp",
    category: "tech",
    colorGrade: "cyber-neon",
    captionStyle: "neon-pill",
    musicMood: "cinematic-pulse",
    tonePreset: "podcast-crisp",
    transition: "slide-left",
    letterbox: false,
    badgeText: "AI POWERED",
  },
];

export function buildLocalScriptScenes(
  language: LanguageCode,
  category: BusinessCategory,
  durationSec: TargetDuration,
  brandName?: string,
  customProfile?: CustomBusinessProfile
): { hook: string; cta: string; scenes: ScriptScene[] } {
  const template = TEMPLATES[language][category];
  const clampedDur = Math.max(10, Math.min(300, Math.round(durationSec)));
  const sceneCount =
    clampedDur <= 20
      ? 3
      : clampedDur <= 40
      ? 4
      : clampedDur <= 75
      ? 5
      : clampedDur <= 135
      ? 7
      : 9;

  const selectedBeats: string[] = [];
  if (sceneCount === 3) {
    selectedBeats.push(template.beats[0], template.beats[1], template.beats[4]);
  } else if (sceneCount === 4) {
    selectedBeats.push(template.beats[0], template.beats[1], template.beats[2], template.beats[4]);
  } else if (sceneCount === 5) {
    selectedBeats.push(...template.beats);
  } else {
    selectedBeats.push(template.beats[0]);
    for (let i = 1; i < sceneCount - 1; i++) {
      selectedBeats.push(template.beats[1 + ((i - 1) % 3)]);
    }
    selectedBeats.push(template.beats[4]);
  }

  const effectiveBrand = customProfile?.businessName?.trim() || brandName?.trim() || "";
  const trade = customProfile?.tradeTitle?.trim() || "";
  const city = customProfile?.city?.trim() || "";
  const highlight = customProfile?.keyHighlight?.trim() || "";
  const phoneCta = customProfile?.phoneCta?.trim() || "";

  // Inject user's custom business edits smoothly when provided
  if (trade && selectedBeats.length > 1) {
    selectedBeats[1] = `${trade}${city ? ` in ${city}` : ""} — ${selectedBeats[1]}`;
  }
  if (highlight && selectedBeats.length > 2) {
    selectedBeats[2] = `${highlight}. ${selectedBeats[2]}`;
  }
  if (phoneCta && selectedBeats.length > 0) {
    selectedBeats[selectedBeats.length - 1] = `${selectedBeats[selectedBeats.length - 1]} (${phoneCta})`;
  }

  const perScene = clampedDur / sceneCount;
  const prefix = effectiveBrand ? `${effectiveBrand}: ` : "";

  const scenes: ScriptScene[] = selectedBeats.map((line, index) => {
    const startSec = Number((index * perScene).toFixed(1));
    const endSec = Number(((index + 1) * perScene).toFixed(1));
    const text = index === 0 && prefix ? `${prefix}${line}` : line;
    const words = text.split(/\s+/);
    const caption = words.length > 9 ? `${words.slice(0, 9).join(" ")}…` : text;
    return {
      id: `scene-${index + 1}`,
      startSec,
      endSec,
      caption,
      voiceoverLine: text,
      motionPreset: MOTION_CYCLE[index % MOTION_CYCLE.length],
      transition: TRANSITION_CYCLE[index % TRANSITION_CYCLE.length],
      mediaAssetIndex: index,
      clipTrimStartSec: 0,
      clipSpeed: 1,
      badgeText: index === 0 ? (trade ? trade.slice(0, 18).toUpperCase() : "FEATURED") : undefined,
      lowerThirdTitle:
        index === 0 && effectiveBrand
          ? `${effectiveBrand}${city ? ` · ${city}` : ""}`
          : index === selectedBeats.length - 1 && phoneCta
          ? phoneCta
          : undefined,
    };
  });

  const finalCta = phoneCta ? `${template.cta} · ${phoneCta}` : template.cta;

  return {
    hook: effectiveBrand ? `${effectiveBrand} — ${template.hook}` : template.hook,
    cta: finalCta,
    scenes,
  };
}

export function getDefaultVoiceId(language: LanguageCode, gender: VoiceGender): string {
  const match = LANGUAGES[language].voices.find((v) => v.gender === gender);
  return match?.id ?? LANGUAGES[language].voices[0].id;
}
