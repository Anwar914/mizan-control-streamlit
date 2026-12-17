# Mizan web (React)

React version of Mizan, running in parallel with the Streamlit app in the repository root. It reads the same `course.json` and `terms.json`.

Stack: Vite, React, TypeScript, Tailwind CSS v4, shadcn/ui (RTL), Recharts. Progress and notes are stored in the browser's `localStorage`; nothing is sent to a server.

```bash
cd web
npm install
npm run dev     # local development
npm test        # simulation tests against reference values from the Python model
npm run build   # static build in dist/
```

Deployment: `.github/workflows/pages.yml` builds and publishes to GitHub Pages on every push to `main` that touches `web/` or the course data. Enable it once under Settings → Pages → Source: GitHub Actions.

Theme: the colors are shadcn CSS variables in `src/index.css` (tweakcn format). To use a tweakcn theme, replace the `:root` and `.dark` blocks. `--measure`, `--heat` and `--grid` are Mizan's own tokens for the control-loop colors.

Components: shadcn components live in `src/components/ui`. Add more with `npx shadcn@latest add <name>`, or add a 21st.dev component by pasting its source into `src/components/`.
