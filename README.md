# Siddharth Sheth · Portfolio

A React 19 portfolio for professional experience, engineering case studies and community work at NIT Surat. Built with Vite 7, React Router, Tailwind CSS, Framer Motion and EmailJS.

## Run locally

Use Node.js 22.12+ and npm. The lockfile pins dependencies.

```sh
npm ci
npm run dev
```

Open the loopback URL printed by Vite. For example, [the site](http://127.0.0.1:5173/) and [the local editor](http://127.0.0.1:5173/admin) share one origin. Keep Vite on loopback. Do not tunnel or publish the dev server.

## Where things live

- `src/pages/Home.jsx` composes the introduction, experience, selected work, leadership, skills, recognition, education and contact sections in reading order.
- `src/assets/portfolioData.json` holds all profile and case-study data. Keep public facts and approved HTTPS links here. Omit optional links when unavailable. Treat the project IDs as permanent URLs.
- `src/components` contains the sections, navigation and shared links, tags and disclosures. `src/index.css` defines responsive typography, spacing, focus treatment and both palettes. Fonts are local. The tiny theme initializer in `index.html` uses OS preference unless the visitor has chosen a theme.
- `src/App.jsx` handles URLs, metadata, hash navigation and history scroll restoration. Legacy anchors include `#hero`, `#projects`, `#skills`, `#about` and `#contact`. The Work link uses `#projects`. `#work` and `#home` also resolve.
- `src/pages/ProjectDetail.jsx` renders public `/project/:id` routes including archived projects. Gallery entries store the original Cloudinary address and a descriptive alt string. The viewer requests a resized version, falls back to the original and allows opening the full image.
- `src/components/StudyExample.jsx` renders interactive illustrations of engineering decisions. SkyBuddy uses a small local A* search on an illustrative floor plan. These examples never query real bookings, documents or payments.
- `src/components/Ink.jsx` draws the section marks. The paper edge uses the original `public/torn.png` as a mask. The handwritten signature, graph paper and project photos remain visible with reduced motion enabled.
- `tools/schema.js` validates the data during build and editor saves. `vite.config.js` generates the Person JSON-LD and sitemap. `vercel.json` keeps the existing SPA rewrite for direct URLs. The optional counter runs on the public homepage only.

## Editing

Open `/admin` during development. Select a section, expand an entry and edit the labelled fields. Use one line per technology, paragraph or flow step. Set the project status to Shipped, Prototype or In development. Archive older work to retain its URL. Drag a handle or focus it and use Space, arrow keys and Space again. Saving writes the full JSON, including changes across sections. Review the diff before publishing. Opening a preview shows the last saved content.

There is no browser password. This is a local development utility. The editor is excluded from production, and only the Vite dev server registers the exact POST path `/api/save-portfolio`. The handler checks loopback, matching origin, JSON type, size, schema and existing project IDs. It replaces a fixed file through a temporary sibling. Production preview serves static files only.

Use **Add case study** for a project with a concrete engineering question. Explain its constraints, decision, tradeoff and limitations. Include two or more scenarios with the steps and consequences of each choice. Add a public source link only after checking access and publication rights. Without a study, a card links to Project details. Work in progress uses Development notes.

### Upgrading old exports

The checked-in file is already upgraded. V1 project IDs and useful galleries remain in place. Profile, education, contacts, experience, leadership and recognition now have their own fields. Structured case studies replace the old Markdown and spotlight flags.

To compare an older JSON export, run `node tools/import-v1.js path/to/export.json` against this checkout. This creates an ignored `migration.local` review file and refuses to overwrite it. Known projects retain the reviewed V2 content in the imported order. Unknown projects become archive candidates. Review any fields marked Review, captions and sharing permissions before manually merging changes. Legacy rankings, links and private data are never automatically copied into the live content file.

### Contact and résumé

EmailJS uses the existing template fields `name`, `email` and `message`. Only the existing browser identifiers are bundled. Set `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID` or `VITE_EMAILJS_PUBLIC_KEY` in an ignored `.env.local` to override them. Setting any one to an empty value displays direct contact links without a form. Never put a private credential in a Vite variable.

The hero’s **View résumé** link opens `public/Siddharth_Sheth.pdf` in a new tab. Replace the file at that path to keep existing links working. Review contact details and project visibility before deploying a replacement.

## Verification

```sh
npm run lint
npm test
npm run build
npm run preview
```

Node tests exercise the data, V1 conversion, invalid edits and a temporary-file save endpoint. The production build goes to `dist`.

1. Check widths 360, 390, 768, 1024 and 1440. Test light, dark, reload and reduced motion. Use Tab, Enter and Escape with the skip link, mobile navigation and disclosures.
2. Follow each header link, refresh a deep hash, and check the sticky header and active item. Open More projects, visit a case study and use browser Back. Verify scroll and the open archive. Check Back to work independently.
3. Visit each URL in the generated sitemap, reload and cycle galleries in both directions. Inspect console and network for missing assets. Check a nonexistent slug and `/admin` return the not-found view in preview. A POST to the editor API must fail.
4. Check blank fields, invalid email and whitespace. In a browser test, intercept `https://api.emailjs.com/**` before submitting, delay the response, and return 503 then 200. Verify disabled submission during pending requests, preserved text on error and cleared inputs on success. Test an empty public key separately.
5. On the development server, change a workstream and reorder a project, save, then reload. Restore the original data after the test. A placeholder demo URL must be rejected without modifying the file.
6. Switch the example in each featured study by mouse and keyboard. Closing the SkyBuddy corridor should draw a longer route around the obstacle. Check the selected control and description change together.
