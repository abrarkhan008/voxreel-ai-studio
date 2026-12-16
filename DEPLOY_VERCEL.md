# Deploying VoxReel AI Studio to GitHub, Vercel & Mobile (100% Free)

## 1. Push to GitHub
Create a new empty repository on https://github.com/new named `voxreel-ai-studio`, then run:

```powershell
cd C:\Users\Rayyan\.gemini\antigravity\scratch\voxreel-ai-studio
git branch -M main
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/voxreel-ai-studio.git
git push -u origin main
```

## 2. Deploy Free to Vercel (Recommended — Automatic Future Updates)
1. Go to https://vercel.com/new and sign in with GitHub.
2. Click **Import** next to your `voxreel-ai-studio` repository.
3. (Optional) Under **Environment Variables**, add `GEMINI_API_KEY` from https://aistudio.google.com/apikey for AI Vision object detection.
4. Click **Deploy**.
   - Every time you run `git push`, Vercel automatically rebuilds and updates your live URL!

### Alternative: Direct Vercel CLI Deploy
```powershell
npm install -g vercel
vercel login
vercel --prod
```

## 3. Use Professionally on Your Mobile Phone (PWA App)
VoxReel AI Studio includes a mobile-first editor UI and PWA manifest (`public/manifest.webmanifest`).
Once your Vercel link (`https://your-app.vercel.app`) is live:
- **Android (Chrome):** Open your Vercel URL → tap `⋮` menu → **Install app** / **Add to Home screen**.
- **iPhone (Safari):** Open your Vercel URL → tap **Share** (`↑`) → **Add to Home Screen**.

You can now upload phone gallery videos/photos directly from mobile, preview Kannada/Hindi/Tamil/Urdu/English AI voices, edit the timeline, and export HD Reels/Shorts/YouTube videos straight to your phone!
