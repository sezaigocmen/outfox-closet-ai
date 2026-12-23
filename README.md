# Outfox Closet AI: live demo

A style app that knows your closet: it suggests outfits for the weather and your day, shows them on you before you get dressed, and plans your week.
Live demo of my UX/UI case study, built as a mobile web app (PWA) from the original design.

**Case study:** https://www.sezaigocmen.com/projects/outfox-closet-ai

## What you can try

- **Today:** open the daily picks, swipe to like or skip, mark what you wore
- **Closet:** scan a rack, review the items, search, filter, tag, build and save outfits
- **AI Studio:** see an outfit on a model, try before you buy, enhance a photo, make a share image, ask a style question
- **Plan:** fill a day or the whole week, see the month
- **Demo states:** sample closet, planned day, evening reminder, offline, out of credits, first launch

On a phone it runs full screen like a native app (Share, then Add to Home Screen). On desktop it shows an iPhone mockup with a QR code. Turkish and English, add `?lang=tr` or `?lang=en` to the link.

## Demo notes

- No backend and no AI calls: answers and images are prepared in advance. Try-on shows only the color and fabric of the top.
- Camera, gallery, location and payment are simulated. Everything you do stays in your browser (localStorage).
- Image credits: see [CREDITS.md](CREDITS.md).

## Tech

React 19, TypeScript, Vite, Tailwind CSS v4, Motion, Zustand, vite-plugin-pwa

```bash
npm install
npm run dev
```

Design and product: **Sezai Göçmen**
