# Product

## Register

product

## Users

A single Trainee logging Sets between lifts at the gym — phone in one hand, limited attention, often poor wifi. Primary job: start a Session from a Day Template, open any Exercise, adjust weight/reps with big taps, Log Set, stay on that Exercise for the next Set.

## Product Purpose

Make strength logging feel as fast as tapping a Polymarket contract: Suggested Set from Last Performance, ±2.5 kg / ±1 rep steppers, one Log Set confirm. Secondary: Body Check-ins and Training Phase for cut/lean-bulk context. Success = logging a Set without typing and without waiting on the network.

## Brand Personality

Decisive, spare, thumb-first. Calm under fluorescent light — no celebration noise, just clear better/same/worse cues.

## Visual direction (redesign)

**Flat product UI** — solid fills, sharp hierarchy, no glass/glow/soft marketing depth. Inspo structure from Pomelo (big type, modular blocks, decisive actions), not their magenta/glass aesthetic.

**Theme:** Light flat is the default (gym LEDs, glanceable ink). Dark flat is a first-class option with the same component vocabulary — not a separate visual language.

**Accent:** Cool mint/teal-green for primary actions (Log Set, Suggested / Up next). Not amber/ember. Set Comparison stays a separate semantic lane — warmer grass for better, muted for same, coral/red for worse — so action green never reads as “you won.”

**Surfaces:** Soft-flat — small consistent radius (~6–8px), solid fills, hairline borders for grouping only. No gradients, glass, glow, or elevation. Suggested Day Template uses a solid accent tint (or equivalent flat treatment), not a gradient wash.

**Type:** DM Sans for UI and headings. IBM Plex Mono only for numeric logging data (weight, reps, timers) — not body copy.

**Theme control:** Manual Light / Dark only. Default Light. Persist the choice. No “Match system” in v1 — gym lighting and OS auto-theme often disagree, and the UI must not flip mid-Session. Theme toggle lives on the Setup screen with Rest Timer and other Trainee prefs — not a separate prefs surface.

**Labels:** Plain hierarchy — sentence case, size/weight only. No uppercase tracked eyebrows on sections. “Gym Tracker” appears once as a quiet wordmark; screen titles state the job (e.g. Dashboard, Start a Session). Section titles are normal headings when needed.

**Suggested Day Template:** Solid mint-tint row plus plain sentence-case “Suggested” text — not a pill chip, not a gradient. Other Day Templates stay neutral soft-flat rows.

**Motion:** State feedback only (press scale / color), 150–250ms ease-out. No page-load choreography. Honor `prefers-reduced-motion`.

## Anti-references

Generic fitness dashboards with stat strips and badge clutter. Typing-heavy workout apps. Purple-gradient “AI SaaS” chrome. Card-stacked hero marketing layouts.

## Design Principles

1. **One job per screen** — home shows the dashboard and lets the Trainee choose Session or Body Check-in; Start Session picks a Day Template; Active Session lists Exercises; Exercise screen logs Sets.
2. **Thumbs over typing** — steppers and confirm; text only for Session Note / rare setup.
3. **History as fuel** — Last Performance and Suggested Set are always visible when logging; never bury them.
4. **Stay in the Set** — after Log Set, remain on the Exercise for the next attempt.
5. **Soft defaults** — Suggested Day Template is highlighted, never forced.

## Accessibility & Inclusion

Large tap targets (≥44px). High contrast for gym lighting. Respect `prefers-reduced-motion`. WCAG AA for body text.
