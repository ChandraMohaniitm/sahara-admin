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

- **HTML5** defines the navigation, record list, and dialog.
- **CSS** handles the responsive layout, typography, and Sahara theme.
- **Vanilla JavaScript** manages forms, image previews, filtering, sorting, pagination, and browser storage.

The project includes local Manrope, Fraunces, and Caveat fonts and static Lucide SVG icons. License files are included in the respective asset folders.

## Run locally

Download or clone the repository and open `index.html` in a modern browser. No package installation, framework, or build step is required.

For static hosting, serve the repository root with `index.html`, `style.css`, `app.js`, and the `public/`, `fonts/`, and `icons/` folders together.

To access entries from the previous version, use the same browser profile, protocol, hostname, and port. Opening a local file may use separate storage, and browser support for persistence on file URLs varies.
