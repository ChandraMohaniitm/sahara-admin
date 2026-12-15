# SAHARA Admin Portal

A frontend prototype for [SAHARA](https://sahara.iitmbs.org/), the Social Welfare Society of the IIT Madras BS Degree Program. It gives society admins a way to manage website content through forms without editing source code or asking a developer for each update.

The portal uses Sahara’s emblem, volunteer illustration, warm paper background, and terracotta accents. It includes sample records so you can try each workflow immediately.

**Demo only.** Changes are saved in the current browser’s `localStorage`. Marking an entry as **Published** only changes its status in the demo. The portal has no backend, authentication, shared database, or connection to the live website.

## What admins can manage

| Section | Details |
| --- | --- |
| Events | Event name, date, and location |
| Collaborations | Partner organization, focus area, and location |
| Team | Member name, role, and team |

In each section, admins can add, preview, edit, and delete entries, attach an image, write a description, and include a link. They can also search records, filter by draft or published status, sort by name, and browse pages of results. Events also support date sorting.

## Tech stack

| Technology | Purpose |
| --- | --- |
| React 19, JavaScript, and HTML5 | Components, forms, and application state |
| Tailwind CSS 4 and custom CSS | Responsive layouts and Sahara’s visual theme |
| Lucide React | Navigation and action icons |
| Fontsource | Locally bundled Fraunces, Manrope, and Caveat fonts |
| Web Storage API | Browser-local persistence using `localStorage` |
| Vite 7 | Development server and production builds |
| Playwright Core and Prettier | Browser checks and source formatting |

## Run locally

Use Node.js 22.12 or later in the 22.x series and npm.

```sh
git clone https://github.com/ChandraMohaniitm/sahara-admin.git
cd sahara-admin
npm ci
npm run dev
```

Open the local URL printed by Vite. To try the editing workflow, add a draft event, refresh the page, and open the saved entry.

## Build and test

- `npm run build` creates the production files in `dist/`.
- `npm run preview` serves the latest build locally.
- `node check.mjs` runs browser checks against the build using an installed copy of Microsoft Edge. It checks adding, reloading, editing, and deleting records in all three sections, checks the page width on mobile, and writes a screenshot to `desktop.png`.
