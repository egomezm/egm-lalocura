# La Locura – Master Plan

## 1. Executive Summary

La Locura is a web-based classroom feedback and engagement tool for first-grade elementary classrooms. It gives real-time, visual, playful feedback that encourages quiet, attentive, well-behaved behavior while gently discouraging interruptions and off-task actions.

The app combines live microphone listening with simple teacher buttons to raise or lower a visible "La Locura chance %". This percentage drives the visual health of a cartoon classroom and the likelihood of a special celebratory character (a rubber duck wearing a motorcycle helmet and sunglasses). A spinning-wheel randomizer, student roster upload, configurable settings and a clean navigation hub complete the experience.

It is intentionally lightweight: student data stays in the browser (remembered on the device for up to 3 months by default; can be switched to session-only), with no accounts and no backend database.

## 2. Scope

**In scope (must-have)**

- Landing / intro page explaining the purpose
- Navigation hub with large icons for all main sections
- Presentation Mode (Teaching Mode): configurable timer + progress bar, live microphone listening (moderately sensitive by default, adjustable), four corner buttons (2 positive, 2 negative) + Stop button bottom center, real-time visual feedback on classroom background and La Locura %
- Randomizer page using a spinning wheel
- Student Upload page (Excel) with smart column detection
- Settings page (edited as a draft; a Save button writes it to the browser session, or creates one, plus optional device storage)
- La Locura probability system that reacts to behavior
- Student data stays in the browser, remembered up to 3 months by default (teacher can switch to session-only)

**Out of scope (v1)**

- User accounts / multi-teacher login
- Server-side database or permanent student records
- Native mobile apps (web-first, responsive)
- Complex analytics dashboards
- Multiple simultaneous classrooms
- Advanced gamification (points, leaderboards, badges beyond La Locura)

**Assumptions**

- Used mainly on a classroom computer, laptop or smartboard
- Teacher is present and presses the four behavior buttons
- Browser supports microphone access and modern web APIs

## 3. Deliverables & Acceptance Criteria

| Deliverable        | Acceptance criteria                                                                           |
| ------------------ | --------------------------------------------------------------------------------------------- |
| Landing page       | Clear, friendly explanation of purpose; one-click entry to Navigation                         |
| Navigation hub     | Large icons for all sections + visible La Locura %                                            |
| Presentation Mode  | Timer, progress bar, mic listening, 4 corner buttons, Stop button, live visual + % updates    |
| Randomizer (wheel) | Spinning wheel with Preferred Names, even La Locura distribution, 5-second reveal, auto-reset |
| Student upload     | Excel import, auto-detect columns, Preferred Name default, checkbox controls for extra fields |
| Settings           | Timer length, mic sensitivity, button labels, La Locura %, storage preference, etc.           |
| Visual system      | Cartoon classroom that gains/loses color and overlay items based on behavior                  |
| Data handling      | No server storage; browser-only, kept up to 3 months unless teacher turns remembering off     |

## 4. Core Features

**Presentation Mode**

- Progress bar at top; microphone runs until the teacher presses Stop
- Positive buttons (top corners): Raised Hand, Quiet Focus → thumbs-up with the button label on the same side, increase %, improve visuals
- Negative buttons (bottom corners): Interrupting, Off Task → thumbs-down with the button label on the same side, decrease %, dim visuals
- Stop (bottom center) → returns to Navigation hub

**Randomizer**

- Spinning wheel by default; sections show Preferred Name
- Already-selected students stay visible but grayed out and are never landed on
- La Locura appearances: 0–5 (default 0, set in Settings). Students and appearances are placed randomly around the wheel (reshuffled on Start over). Each spin picks uniformly among the not-yet-selected students and not-yet-used La Locura appearances; a used one is grayed out and can't come up again (set 2+ to see it more than once)
- 5-second celebration, then auto-reset; single Spin button
- A "Try again" button on the reveal skips the wait and returns to the wheel

**Visual feedback language**

- Default: dark/black cartoon classroom (art in `public/img/classroom.jpg`, supplied by the owner; character in `public/img/duck.jpg`)
- Good behavior → progressive color + positive overlays (stars, growing plant, framed awards)
- Poor behavior → color fades, overlays disappear (optional future negative effects)

## 5. Technical Approach

- Vite + React + TypeScript, Tailwind CSS, React Router (hash routing); React state/context only
- Static bundle on GitHub Pages at https://lalocura.egmzone.com (base `/`); no backend for v1
- PWA: installable and offline after first load
- Storage: sessionStorage plus localStorage (remember on by default, teacher-controlled, max 3 months)
- Microphone: Web Audio API with configurable sensitivity thresholds
- Excel parsing: read-excel-file (.xlsx, lightweight; chosen over SheetJS for a maintained npm package)
- Animations: CSS plus a lightweight library (Motion One or GSAP)
- Quality: ESLint, Prettier, Playwright e2e
- CI/CD: GitHub Actions build + deploy to Pages

## 6. Design Principles

- Extremely low cognitive load for first-graders
- Teacher controls reachable in one glance/touch
- Strong, immediate visual cause-and-effect
- Playful but not chaotic
- Fully configurable labels and sensitivity so teachers can adapt it to their class culture
- Visual theme: "glow rave" — dark navy/purple background, neon cyan, pink and yellow outlines and glows, chunky rounded buttons and playful cartoon colors (inspired by PBS Kids Skillsville and kids glow-party artwork). Theme classes live in `src/index.css`.

## 7. Versioning & Conventions

Major.Minor.Patch, shown in the footer (current 0.12.0). Commits go straight to `main` (no branches or PRs).
