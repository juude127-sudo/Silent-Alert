# Silent Alert

A bilingual (English / Arabic) assistive communication web application designed to help users display clear help requests without speaking.

## Features

- Switch between English (LTR) and Arabic (RTL).
- Choose between two help requests: an inhaler or personal space.
- Display a dedicated request card with a clear message and visual indicator.
- Read the request aloud using the browser's speech synthesis when supported.
- Use a high-contrast card for the personal-space request.
- Remember request-selection counts in the browser's local storage.
- Navigate through wrong-request, cancellation, and completed-help screens.

## Technology

- React
- TypeScript
- Vite
- Tailwind CSS
- Lucide React icons
- Browser Speech Synthesis API

## Requirements

- Node.js (LTS recommended)
- npm

## Run locally

1. Download or clone this repository.
2. Open a terminal in the project folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL printed by Vite in your browser.

## Create a production build

```bash
npm run build
```

The production files are generated in the `dist` folder.

## Project structure

```text
silent-alert/
├── public/
├── src/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

## Notes

- Speech playback depends on browser and device support.
- Usage counts are stored locally in the current browser; they are not synced between devices.
- This repository is a React/Vite project scaffolded around the supplied `App.tsx` source. Review the app in a browser and compare it with the Lovable version before submission.
