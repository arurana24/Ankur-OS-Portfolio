# Ankur Dhatwalia — Portfolio

Interactive, Apple-OS-inspired personal portfolio for **Ankur Dhatwalia** (B.Tech Aerospace Engineering at Punjab Engineering College, Strategy & Planning Intern at McCann Worldgroup, and Brand Consultant & Product Intern at Marqueting Ventures).

Built with semantic static HTML, modular CSS, vanilla ES modules, and a custom real-time WebGL **Gargantua ("Horizon")** 3D entrance powered by Three.js + GLSL raymarching.

---

## Architecture & Highlights

### 1. Horizon 3D Entrance ([horizon-intro.js](./horizon-intro.js), [data.js](./data.js), [gargantua-shader.js](./gargantua-shader.js), [horizon-intro.css](./horizon-intro.css))
A scroll-driven, full-viewport entrance before landing cleanly on the bento grid:
- **Real-Time 3D Geodesic Raymarched Gargantua (`gargantua-shader.js`):**
  - 88-step 2nd-order midpoint geodesic integration with gentle Kerr frame dragging (`spinDrag`) and exact `y = 0` midplane crossing sampling so upper and lower gravitationally lensed Einstein arches render without step-slicing bands.
  - Volumetric domain-warped logarithmic-spiral plasma filaments, cool self-shadowing dust veins, orbiting incandescent embers, and flow-aligned relativistic Doppler beaming (`tanDir`).
  - Multi-order photon sphere rim (`minR` + `totalBend`), subtle outer ghost Einstein arcs, `UnrealBloomPass` + `ACESFilmicToneMapping`, slowly rotating 3-layer `starfield`, and responsive portrait pullback (`zStart = 14.5 + portrait * 7.2`) so the disk fits cleanly inside mobile viewports.
- **Customizable Phase 1 Card Pool & Phase 2 Pivot (`data.js`):**
  - `horizon.cards` configures the floating cards across WhatsApp, Slack, browser/doc clutter, social feeds, Reels, and Aerospace/Product nods; `horizon.copy` configures the Phase 2 transition lines (`"Still obsessed with how things work."` / `"New launchpad: building products."`), scroll cue, and skip label.
  - Cards emerge smoothly from behind the camera (`z = +440 -> +110px`) with zero initial shake, then accelerate exponentially (`Math.pow(k, 2.75)`) straight into `-1100px` Z as turbulence (`Math.pow(k, 2.15)`) and card-shed sparks ramp up. Clicking any card immediately pulls it straight into the singularity.
  - 48 additive-blended radial **Light Bars** (`lightBars`) and 115 orbiting `vortexParticles` accelerate inward into Gargantua and cut cleanly at the blinding Horizon flash (`p = 0.62 -> 0.675`) before the Phase 2 pivot statement fades over silence (`0.72 -> 0.88`) and Bento tiles dock spatially into grid position (`0.87 -> 1.00`).
- **Sound, Navigation & Replay Controls:**
  - Streams Hans Zimmer's *Cornfield Chase* preview layered with synthesized sub-bass rumble, interstellar clock ticks, and shatter SFX (`AudioEngine`), cutting to silence at Horizon crossing.
  - Advances via scroll wheel, stage clicks, or keyboard (`ArrowDown`, `PageDown`, `Space`, `Enter`, plus `ArrowUp`/`PageUp`), and supports **Skip** (`#hz-skip`), the top-right rewind button (`#hz-rewind`), **Replay Tour** below the grid (`[data-replay-tour]`), and `Replay Tour` inside Spotlight search (`⌘K` / `/` or `/?tour=1`).

### 2. Home Bento Grid ([index.html](./index.html), [home.css](./home.css))
Responsive 4-column desktop / 2-column mobile Apple widget grid with View Transitions (`@view-transition`), Light/Dark theme switcher ([theme.js](./theme.js)), Liquid Glass toggle ([glass.js](./glass.js)), haptic UI audio ([sound.js](./sound.js), [haptics.js](./haptics.js)), and drag-and-drop widget rearranging ([rearrange.js](./rearrange.js)):
- **Intro & Interactive Thought Cycler:** Highlights Product & Strategy focus with an interactive thought cycler pill on desktop.
- **Siri / Memoji Avatar ([memoji.js](./memoji.js), [memoji.css](./memoji.css), [audio.js](./audio.js)):** Pixel-art portrait (`app-about` shared View Transition with `/about/`) that transforms into Memoji with synthesized Web Audio Siri chimes.
- **Office Hours ([officehours.js](./officehours.js)):** Apple Calendar widget displaying live weekday/date and weekday slot picker wired to Calendly.
- **App Switcher ([switcher.js](./switcher.js)):** Interactive dock switching between Notion, Projects, Creative Tools, Books/Podcasts, and Writing.
- **Mindset & Notes (`tile--newsletter` + `#ml-modal`):** Apple Mail-style notes viewer with an interactive floating popup modal.
- **Career Freeform Board ([freeform.js](./freeform.js), [freeform.css](./freeform.css)):** Zoomable infinite-feeling canvas with sticky notes, photos, connectors, and Ankur's career timeline.
- **Photo Booth ([photobooth.js](./photobooth.js)):** Live webcam booth with real-time filters and snapshot capture.
- **Travel Photos ([photos.js](./photos.js)):** Interactive carousel across Sukhna Lake, Spiti Valley, Ladakh, Jaipur, Manali, Udaipur, and Mumbai with EXIF camera details.
- **YouTube Music Player ([playlists.js](./playlists.js), [music-persist.js](./music-persist.js)):** Playlist switcher + audio playback persisted across `/about/`, `/writing/`, and `/projects/` page transitions.
- **Bookshelf ([books.js](./books.js)):** Interactive stacked book covers linking to reading favorites.
- **Contact ([contact.js](./contact.js)):** Direct links to Email (with one-click copy), LinkedIn, X, and Google Drive Resume.
- **Find My ([findmy.js](./findmy.js)):** Interactive Apple Maps-styled Chandigarh pin with zoom controls.
- **Spotlight Search ([spotlight.js](./spotlight.js)):** Site-wide command palette (`⌘K` / `Ctrl+K` / `/` or mobile nav magnifier) indexing pages, case studies, projects, sections, and external links.

### 3. Dedicated Pages
- **About ([about/index.html](./about/index.html), [about.css](./about.css), [about.js](./about.js)):** Styled as a macOS Apple Notes window with collapsible sidebars, scroll-synced section highlights, expandable career timeline drawers, and a local browser-persisted scratchpad composer (`localStorage` key `ankur_about_draft`).
- **Writing ([writing/index.html](./writing/index.html), [writing.css](./writing.css), [writing.js](./writing.js)):** Topic-filterable case study bento grid + chronological archive (`Strategy`, `Product`, `Brand Scan`, `Consumer Insight`), including full-width *Orbital Intelligence* and 7 full case study articles under `writing/*/index.html`.
- **Projects ([projects/index.html](./projects/index.html), [projects.css](./projects.css)):** Showcase & dedicated detail pages under `projects/*/index.html` (*Orbital Intelligence*, *Marqueting Ventures Platform*, *Studio Control*, *Instagram Metric Matrix*, *YouTube Metrics Auditor*).

---

## Project Structure

```text
sam-dickie-site/
├── index.html                  # Home bento grid + Horizon entrance + Notes modal
├── data.js                     # Single source of truth for all site copy, data & media
├── data-store.js               # Runtime loader, preview drafts & data.js serializer
├── hydrate.js                  # Dynamic renderer across Home, About, Writing & Projects
├── arurana24/                  # PAT-gated CMS studio pushing updates to GitHub
├── gargantua-shader.js         # Real-time 3D WebGL Gargantua raymarcher + bloom
├── horizon-intro.js            # Scroll physics, spatial Bento docking, AudioEngine
├── horizon-intro.css           # Horizon stage, debris cards, and rewind styles
├── styles.css                  # Shared tokens, liquid glass nav, View Transitions
├── home.css / freeform.css / memoji.css / glass.css
├── about/                      # Apple Notes-style About page + local scratchpad
├── writing/                    # Writing index + 7 case study pages
├── projects/                   # Projects showcase + 5 project detail pages
├── assets/                     # Fonts, brand favicon SVG, app icons, photos, covers
├── *.js                        # Modular ES widget controllers & Spotlight search
├── start-server.ps1            # Windows PowerShell local server helper (port 8000)
└── start-server.bat            # Windows batch local server helper
```

---

## Local Development

Run any static HTTP server from `sam-dickie-site/` (ES modules require HTTP rather than `file://`):

```powershell
# PowerShell
.\start-server.ps1
```

Or using Python directly:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/` (do a hard refresh `Ctrl+Shift+R` or click the top-right clock Rewind button after clearing session storage to replay Horizon).
