# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.



BeaverHealth — React + Vite
A healthcare web application built with React, Vite, and Tailwind CSS.
Tech Stack
React 18 — UI library
Vite — build tool with HMR
Tailwind CSS — utility-first styling
React Icons — icon library
Getting Started
1. Clone the repository
```bash
git clone https://github.com/your-username/beaverhealth.git
cd beaverhealth
```
2. Install dependencies
```bash
npm install
```
3. Set up environment variables
Create a `.env` file in the root directory:
```env
VITE_API_BASE_URL=https://your-api-url.com
```
4. Start the development server
```bash
npm run dev
```
App runs at `http://localhost:5173`
Available Scripts
Script	Description
`npm run dev`	Start development server
`npm run build`	Build for production
`npm run preview`	Preview production build locally
`npm run lint`	Run ESLint checks
Project Structure
```
beaverhealth/
├── public/
├── src/
│   ├── assets/
│   │   ├── Icons/
│   │   │   └── Beaverhealth_icon.svg
│   │   └── Images/
│   │       └── login_bg.svg
│   ├── components/
│   ├── pages/
│   │   └── Login/
│   │       └── Login.jsx
│   ├── App.jsx
│   └── main.jsx
├── .env
├── .gitignore
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
```
Tailwind CSS Setup
Tailwind CSS is already configured in this project. If you need to install it manually:
```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```
Add Tailwind directives to `src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```
Tailwind is configured in `tailwind.config.js`. If you add new folders, include them in the `content` array:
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
Building for Production
```bash
npm run build
```
Output will be in the `dist/` folder.
.gitignore Checklist
Ensure these entries are in your `.gitignore`:
```
node_modules/
dist/
.env
.env.local
```
License
Private — BeaverHealth © 2026