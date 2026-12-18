# Simplified Survey Campaign Builder

A React app to build a survey campaign from **Content** and **Styling** tabs, with a **live mobile preview** that updates instantly (no Save button, no refresh).

**Live Demo:** [https://appversal-survey-builder-lovat.vercel.app/](https://appversal-survey-builder-lovat.vercel.app/)
**GitHub Repo:** [https://github.com/Antimakumari06/appversal-survey-builder](https://github.com/Antimakumari06/appversal-survey-builder)

## Features

### Content tab
- **Introduction Page:** set the number of survey pages (1 page = 1 question). Question sections are created or removed automatically; existing data is kept.
- **Question Page:** title, subtitle, dynamic options (add / delete, minimum 2, unlimited), additional-comments toggle, simple conditional logic (add condition, redirect based on the selected option) and submit button text, configured per question.
- **Thank You Page** (optional toggle): media upload (PNG, JPG, JPEG, GIF, Lottie `.json`), title, subtitle, CTA button text and redirect (No redirect / URL / Close survey).

### Styling tab
- **Appearance:** background color, four corner radii, display delay (seconds), backdrop color and opacity.
- **Question Title / Subtitle:** color, font family, size, weight, bold / italic / underline, alignment, margins.
- **Option List:** Radio, Checkbox, Filled or Alternative layout, option height, bullet and option spacing, corner radius.
- **Selected / Unselected option** and **Additional Comment:** border, text and background color, border width, font, size, weight, style, alignment.
- **CTA Button:** full-width toggle, colors, font, height, width, border width, four corner radii, alignment, margins.
- **Cross Button:** enable / disable, predefined styles, custom icon upload, colors, size, margins.
- **Thank You Page:** title, subtitle, image (width, height, margins) and button styling.

### Live Mobile Preview
Shown on the right side. Supports dynamic questions and options, additional comments, CTA button, cross button, thank-you page, uploaded media (including Lottie), backdrop, display delay and every styling change. Use the Q1 / Q2 / Thank You chips to jump to any screen, or answer and submit to test the logic flow.

## Tech Stack

- React (JavaScript, JSX)
- Vite
- Plain CSS
- lottie-web (Lottie animation playback)
- State management: React `useState` hooks

## Setup Instructions

Requirements: Node.js 18 or newer.

```bash
# 1. install dependencies
npm install

# 2. start the dev server
npm run dev
# open http://localhost:5173

# 3. production build (output in /dist)
npm run build
```

## Folder Structure

```
appversal-survey-builder/
├── public/
├── src/
│   ├── assets/
│   ├── App.jsx        # state, reusable form components, Content tab, Styling tab, live preview
│   ├── App.css        # all app styles
│   ├── index.css      # global base styles
│   └── main.jsx       # entry point
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## How it works

- All survey data (`questions`, `thankYou`, `styles`) lives in the `App` component. The editor tabs and the preview read the same state, so every change appears in the preview instantly.
- Styling values are updated through one `set("title.margin.top", value)` helper that writes into a nested object by path, so each style field does not need its own handler.
- `TextStyleEditor`, `BoxStyleEditor` and `ButtonStyleEditor` are reusable and used for the question title, subtitle, options, comment box, CTA button and the thank-you page.

## Deployment

Deployed on Vercel (build command `npm run build`, output directory `dist`).

**Live link:** [https://appversal-survey-builder-lovat.vercel.app/](https://appversal-survey-builder-lovat.vercel.app/)