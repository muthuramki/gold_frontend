# Gold — React + Vite

A multi-shop jewellery management web application built with React, Vite, Tailwind CSS, and Redux Toolkit.

## Tech Stack

- **React 18** — UI library
- **Vite** — build tool with HMR
- **Tailwind CSS v4** — utility-first styling
- **Redux Toolkit + React Redux** — global state management
- **React Router** — client-side routing
- **Axios** — API requests
- **React Google Maps API** — address autocomplete & map pickers (branch locations)
- **React Icons + Lucide React** — icon libraries
- **Zod** — schema validation
- **ESLint** — linting

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/muthuramki/gold_frontend.git
cd gold_frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env` file in the root directory:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

### 4. Start the development server

```bash
npm run dev
```

App runs at `http://localhost:5173`

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint checks |

## Project Structure

```
gold_frontend/
├── public/
├── src/
│   ├── assets/
│   │   └── Icon/
│   ├── Components/
│   │   ├── Branch/            # AddNewBranch, branch list & forms
│   │   ├── Customers/
│   │   ├── Dashboard/         # Branchrow, Goldsilverrate, Saleschart, Schemerow...
│   │   ├── Products/
│   │   └── Sales/
│   ├── context/
│   ├── hooks/
│   ├── pages/                 # Login, Dashboard route pages
│   ├── routes/                # Route definitions / guards
│   ├── services/               # Axios API service calls
│   ├── store/
│   │   └── slices/             # Redux Toolkit slices
│   ├── utils/                  # useGoogleMaps, helpers
│   ├── App.jsx
│   └── main.jsx
├── .env
├── .gitignore
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
```

## Tailwind CSS Setup

Tailwind CSS v4 is already configured in this project via `@tailwindcss/postcss`. If you need to install it manually:

```bash
npm install -D tailwindcss @tailwindcss/postcss autoprefixer
```

Add the Tailwind import to `src/index.css`:

```css
@import "tailwindcss";
```

If you add new folders, include them in the `content` array of `tailwind.config.js`:

```js
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

## Google Maps Setup

Branch address autocomplete (`src/utils/useGoogleMaps.js` + `AddressAutocomplete`) relies on `@react-google-maps/api` and `@googlemaps/js-api-loader`. Make sure `VITE_GOOGLE_MAPS_API_KEY` is set in `.env`, with the **Maps JavaScript API** and **Places API** enabled on that key in the Google Cloud Console.

## State Management

Global state is managed with **Redux Toolkit**. Slices live in `src/store/slices/`. Add a new slice with `createSlice`, then register its reducer in the store's root reducer.

## Building for Production

```bash
npm run build
```

Output will be in the `dist/` folder.

```bash
npm run preview
```

Serves the production build locally for a final check before deploy.

## .gitignore Checklist

Ensure these entries are in your `.gitignore`:

```
node_modules/
dist/
.env
.env.local
.vscode/
```

## License

Private — Gold © 2026