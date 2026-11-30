# PeerGuide Design Plan

## Subject & Audience
**Subject**: A student-to-student help platform where stuck students post tickets and peers who've solved similar problems claim them. Credits circulate as proof of help given/received.

**Audience**: College students (18-24), stressed, working late, pragmatic. They value utility over polish, authenticity over marketing speak.

**Primary Job**: Get unstuck fast. The design must feel like a working desk, not a landing page.

---

## Color Tokens (from existing CSS - refined)

| Token | Hex | Role |
|-------|-----|------|
| `--ink` | `#173037` | Primary text, deep backgrounds |
| `--ink-deep` | `#0e2025` | Footer, high-contrast text |
| `--paper` | `#f8f3e7` | Card backgrounds, form surfaces |
| `--fog` | `#e6e9df` | Page background (warm off-white) |
| `--red` | `#ec513b` | Primary action, accents, CTAs |
| `--red-dark` | `#c83d2b` | Hover states, emphasis |
| `--yellow` | `#f3c747` | Highlights, active states, focus rings |
| `--mint` | `#a8dfce` | Success states, resolved tickets |
| `--line` | `rgba(23,48,55,.2)` | Borders, dividers |
| `--soft-line` | `rgba(248,243,231,.2)` | Dark surface borders |

**No additions** — this palette already has character. Resist adding "modern" blues or purples.

---

## Typography

| Role | Font | Scale |
|------|------|-------|
| Display/Headings | `Bricolage Grotesque` (variable, opsz 12-96) | `clamp(4rem, 8vw, 8.4rem)` → `clamp(2.7rem, 5.4vw, 5.7rem)` → `clamp(1.5rem, 2vw, 2rem)` |
| Body/UI | `Bricolage Grotesque` (same family, 400-600) | `16px` base, `1.06rem` lead |
| Mono/Labels/Data | `DM Mono` | `.62rem` - `.88rem` |

**Principles**:
- One family (`Bricolage Grotesque`) for everything — weight/width/opsz do the work
- `DM Mono` only for labels, codes, receipts, hints — never for reading text
- Line lengths ≤ 47ch for body, ≤ 14ch for headlines
- Letter-spacing: tight on display (-.095em), loose on mono labels (+.04em)
- No all-caps, no single-word color accents in headlines

---

## Layout Concept

**Grid**: 12-column implicit, max-width `1240px` (var(--page) = `clamp(1.2rem, 5vw, 5.5rem)` side padding)

**Section rhythm**: `clamp(5rem, 11vw, 10rem)` vertical padding between major sections

**Alignment**: Left-aligned by default. Center only for:
- Hero headline (max-width `7ch`)
- Footer small print
- Marquee (forced center by animation)

**Wireframes**:

```
HERO (820px / 100svh)
┌─────────────────────────────────────────────────────────┐
│  [availability badge]   ← 7ch headline "Stuck is a      │
│                           starting point."             │
│  [hero-intro 47ch]                                         │
│  [CTA button] [text link]                                  │
│  [quick-stats: 3 items, red left borders]               │
├──────────────────┬──────────────────────────────────────┤
│                  │  [canvas: ticketScene - interactive] │
│   COPY (1.05fr)  │  [fallback: 3 paper tickets]        │
│                  │  [scene-caption + reset button]      │
└──────────────────┴──────────────────────────────────────┘

MARQUEE (ink bg, paper text, yellow bullets)
[React deploy ✳ Figma prototype ✳ SQL joins ✳ ML model eval ✳ Capstone panic] ×2 crawling

HELP FLOW (paper bg)
┌─────────────────────────────────────────────────────────┐
│ [kicker "The help loop"]    [intro paragraph, 36ch]    │
│ [h2 "One small handoff / can change the whole week."]  │
├──────────────┬──────────────┬───────────────────────────┤
│ [1 POSTED]   │ [2 CLAIMED]  │ [3 RESOLVED]              │
│ [stamp]      │ [stamp]      │ [stamp]                   │
│ [h3 12ch]    │ [h3 12ch]    │ [h3 12ch]                 │
│ [p 30ch]     │ [p 30ch]     │ [p 30ch]                  │
│ [code quote] │ [code quote] │ [code quote]              │
└──────────────┴──────────────┴───────────────────────────┘

CREDIT RECEIPT (ink bg, paper card rotated 2deg)
┌─────────────────────────┬─────────────────────────────┐
│ [kicker "Your record"]  │  [receipt card]             │
│ [h2 11ch "The work..."] │  [PEERGUIDE / RECEIPT #0148]│
│ [body 42ch]             │  [h3 "Help given,/properly"]│
│ [CTA button--paper]     │  [3 lines + total]          │
│                         │  [footnote mono]            │
└─────────────────────────┴─────────────────────────────┘

COURSES (fog bg, 3 cards with ink border + shadow)
┌─────────────────────────────────────────────────────────┐
│ [kicker] [h2 14ch "The things no syllabus / explains"] │
│ [body paragraph]                                        │
├──────────────┬──────────────┬───────────────────────────┤
│ [yellow]     │ [mint, mt+]  │ [red/coral]               │
│ [type mono]  │ [type mono]  │ [type mono]               │
│ [h3 2.35rem] │ [h3 2.35rem] │ [h3 2.35rem]             │
│ [body]       │ [body]       │ [body]                    │
│ [footer]     │ [footer]     │ [footer]                  │
└──────────────┴──────────────┴───────────────────────────┘

POST TICKET (red bg, paper form card)
┌─────────────────────┬────────────────────────────────────┐
│ [kicker]            │  [form: name|email]                │
│ [h2 2-col "What    │  [textarea problem]                │
│  needs/unblocking"] │  [urgency: radio trio]             │
│ [body]              │  [submit button--red full-width]   │
│                     │  [status toast]                    │
└─────────────────────┴────────────────────────────────────┘
```

---

## Motion Principles (Framer Motion)

**One orchestrated moment** — not scatter effects. These specific moments:

| Moment | Trigger | Animation |
|--------|---------|-----------|
| Hero entrance | Page load | Staggered: badge → headline (line-by-line) → intro → CTA → stats → canvas fade-in. Total ~800ms. |
| Marquee | Continuous | CSS `crawl` animation (no JS) |
| Flow steps | Scroll into view | Each card: `y: 30 → 0`, `opacity: 0 → 1`, stagger 100ms. `whileInView: {once: true}` |
| Receipt card | Scroll | Subtle rotate `2deg → 0deg` + `scale: 0.98 → 1` |
| Course cards | Hover | `y: -4px, rotate: -0.6deg`, shadow deepens (CSS transition, no Framer) |
| Form field focus | Focus | `border-color: yellow`, `box-shadow: 0 0 0 3px rgba(yellow, .17)` (CSS) |
| Form submit success | Submit | Toast: `opacity: 0 → 1`, `y: 10 → 0`, auto-dismiss 4s |
| Ticket canvas | Pointer move | Parallax on cards (existing 2D canvas, keep) |
| Mobile menu | Toggle | Slide from right: `x: 100% → 0`, backdrop fade |

**Reduced motion**: All Framer animations respect `prefers-reduced-motion` via `useReducedMotion` hook — instant transitions when enabled.

**Easing**: `cubic-bezier(.22, .8, .2, 1)` (var(--ease)) for all custom easings.

---

## Distinctive Choices (not defaults)

1. **No cards-in-a-row SaaS kit** — Flow steps are a bordered grid with stamps, not rounded cards with shadows.
2. **Receipt is a physical artifact** — Rotated paper card with dashed lines, not a "pricing card".
3. **Stamps not numbers** — "POSTED/CLAIMED/RESOLVED" stamps rotated ±3deg, not "01/02/03".
4. **Marquee as topic pulse** — Crawling topics, not a testimonial carousel.
5. **Canvas as live desk** — Interactive 2D ticket queue with pointer parallax, not an illustration.
6. **One typeface family** — Bricolage Grotesque variable does display + body; DM Mono only for data.
7. **Red primary, not blue** — `#ec513b` for CTAs, not the default trust-blue.
8. **Paper texture metaphor** — `box-shadow: 7px 7px 0 ink` (hard offset shadows), not soft `rgba(0,0,0,.1)`.

---

## Review Against Brief

| Default AI trait | This plan |
|-----------------|-----------|
| Cream bg + terracotta accent | **Fog (`#e6e9df`) + Red (`#ec513b`)** — distinct, not Anthropic's palette |
| Near-black + acid green | **Ink (`#173037`) + Yellow (`#f3c747`)** — warmer, paper-like |
| Broadsheet hairlines | **Hard offset shadows (7px/10px/15px)** — tactile paper feel |
| SaaS card kit | **Stamped flow grid + rotated receipt + paper tickets** — no rounded cards |
| ALL-CAPS eyebrows | **Mono kickers, sentence case** — readable, not decorative |
| Monospace data labels | **DM Mono only for labels/codes/receipts** — intentional |
| `→` on every button | **Only on text links & form submit** — meaningful direction |

---

## Next Steps

1. Add Framer Motion to Hero (entrance sequence)
2. Add Framer Motion scroll reveals to FlowSection, CreditsSection, CoursesSection
3. Add Framer Motion to PostTicketForm submit toast
4. Add mobile menu Framer animation
5. Verify reduced-motion works everywhere
6. Test on mobile (375px) and desktop (1440px)