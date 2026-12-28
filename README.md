# Anirban Banerjee’s portfolio

A React and TypeScript portfolio with interactive skill badges, a scroll-driven journey, and project case studies.

## Run locally

```sh
npm install
npm run dev
```

Run `npm run build` to type-check the app and write the production site to `dist/`. Use `npm run preview` to serve that build locally.

## Project structure

- `src/main.tsx` starts React. `src/app/` owns startup and page composition.
- `src/features/` groups each section or dialog with the styles and helpers it owns.
- `src/components/layout/` contains the shared site navigation.
- `src/components/ui/` contains reusable UI and keeps the shadcn component alias stable.
- `src/styles/index.css` holds the base styles and Tailwind configuration.
- `src/data/portfolio.ts` holds editable portfolio content. `src/examples/` holds unused reference components.

The home page opens with a short, skippable checkerboard intro. Direct section links and reduced-motion preferences skip the intro. The Re-sketch button plays the portrait drawing animation. The hero font is bundled locally under the [Inter font license](public/inter-OFL.txt).

## Update portfolio content

The main content lives in [src/data/portfolio.ts](src/data/portfolio.ts).

- Update the public email, social profiles, skills, and education in the portfolio data. Only add employment records once the details are confirmed.
- Add source and demo URLs to projects when they’re available. Each case study has a shareable link in the form `/#case-study/project-id`.
- Place your résumé PDF in `public/` and set `resumeUrl` to its public path. Until then, visitors can open a profile summary generated from the portfolio data.


