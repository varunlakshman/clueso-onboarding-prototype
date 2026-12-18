# Clueso onboarding prototype

A clickable prototype of the onboarding flow, built in plain HTML, CSS and JavaScript (no build step).

## Routes

The flow exists in three independent copies, so versions can be compared side by side. The switcher in the top bar moves between them; switching starts again from step 1 and clears every route's saved progress.

| Switcher label | Folder | What it is |
|---|---|---|
| Route 1 | `clueso-onboarding/route-1/` | Goals with checkboxes and sample clips in a dotted, pulsing panel; profile and workspace merged into one step with a lanyard ID card |
| Route 2 | `clueso-onboarding/route-2/` | Goals as a 2 × 4 grid of cards, each showing a still from its sample clip that loops on hover |
| Original | `clueso-onboarding/route-3/` | The original flow (a copy of Route 2 before its card grid) |

Each route has its own `index.html`, `app.js` and `styles.css`. All routes share `clueso-onboarding/assets/` (logos and fonts), so a change there affects every route.

## Run it

Serve the `clueso-onboarding` folder over HTTP, then open http://localhost:4173/route-1/

```bash
python3 -m http.server 4173 --directory clueso-onboarding
```

On a Mac without Python, the system Ruby works too:

```bash
ruby .claude/serve-prototype.rb clueso-onboarding 4173
```

## Fonts

Titles use Nohemi and body text uses Geist (`clueso-onboarding/assets/fonts/`, Geist licence in `Geist-OFL.txt`). The titles inside the sample clips use Inter Bold, loaded from Google Fonts.
