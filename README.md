# Jalan Korea

Learn Korean from zero and prepare for TOPIK. A mobile-first web app with no build step.

## Files
- `index.html`, `styles.css`, `app.js`: the app (onboarding, home, courses, level map, lessons, AI tutor)
- `content.js`: all lessons and UI text in English and Bahasa Indonesia. Add lessons here.
- `api/tutor.js`: AI tutor "Dol" (Vercel serverless function, Google Gemini)
- `img/`: 3D illustrations (transparent WebP)

## AI tutor
Set `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) in Vercel → Project → Settings → Environment Variables.
Without a key, the tutor shows the built-in explanation for each question.

## Characters
- Dol (stepping-stone teacher): guide and AI tutor in every lesson
- Convenience tiger, Delivery magpie, Office bear, Street stall shiba, Subway rabbit, Café otter: one per conversation unit; their cheering / thinking / sad poses are used for feedback
