---
name: "web-design-review"
description: "檢查現有網頁與設計新網頁並避開 AI 味：13 項準則審查（必修／建議修／備註＋能否上線）、公司設計規範合規檢查（開工前先向使用者要規範）、防 AI 套路（視覺、文案、動效、版面），以及 polish、bolder、quieter、distill、typeset、layout、colorize、clarify、harden、adapt、optimize 等修改指令。網頁做完要驗收、覺得像 AI 做的、要精修某一塊時使用。"
---

# Web Design Review（網頁檢查與防 AI 味）

> **技能簡介**
> - 功用：13 項準則審查（必修／建議修／備註＋能否上線結論）、公司設計規範合規檢查、避開 AI 套路（制式卡片、漸層字、空洞文案、捲動淡入）、修改指令（polish、bolder、quieter、distill、typeset、layout、colorize、clarify、harden、adapt、optimize）。
> - 使用時機：網頁做完要驗收；覺得頁面像 AI 做的；要精修某一塊；做新網頁前先走一遍流程。
> - 開工前：先問使用者有沒有公司設計規範（見 §1），有就照它檢查，不自己套任何公司的格式。
> - 搭配：動效方法看 `ui-motion-craft`；從零架公司網站看 `company-site-builder`；個人網站看 `personal-site-builder`。

Merged from Impeccable (pbakaus, Apache 2.0), design.how ui-review (arla6ka, MIT) and Taste Skill (leonxlnx, MIT). The originals ship CLIs, detectors and gate scripts; none are here. Do the same checks by reading the code and looking at the rendered page. Say plainly what you verified by looking/running and what you only read.

Two jobs: **CHECK** an existing page, and **DESIGN** a new one without the generic AI look. Report to the user in Traditional Chinese, short, bullets, findings first.

## 0. Priorities and routing

1. **The brief wins, and the company's design system is the brief.** Before any CHECK or DESIGN, get the design system the page must follow (§1). Once provided, its colors, type, spacing, components and LOGO rules are fixed: this skill supplies method only. Never recolor, swap fonts, redraw the logo or invent a new visual world. Where a rule below conflicts with the provided design system (e.g. it uses colored left edges or an eyebrow style), the design system wins; say so in one line, don't "fix" it. Unknown values are `[佔位]`, never invented. Motion: use ui-motion-craft for the method, the design system's motion tokens for the values.
2. **Refinement preserves; redesign replaces.** Check/polish/fix keeps the incumbent identity, behavior, copy and everything outside scope (ask before changing factual copy or adding claims). Only a requested redesign replaces the look.
3. **Scope is sovereign.** Touch only the named target; no new colors, fonts, radii, shadows or primitives unless asked.
4. **Mode by surface, not product:** Persuade (landing, marketing: earn action), Operate (app UI, dashboards, internal tools: scanability and consistency beat expression), Read (docs, articles), Experience (portfolios: the artifact leads).

Route: "check/review/is this ready" → §1 then §3; "brand / design-system compliance" → §1 + §3; "design/build a new page" → §4; a named command (polish, bolder, quieter, distill, typeset, layout, colorize, clarify, harden, adapt, optimize) → §5; motion work → ui-motion-craft.

## 1. Company design system (ask first)

This skill carries no company's colors, fonts, components or logo rules. **Before every CHECK or DESIGN, ask the user** (AskUserQuestion, skip what is already in the conversation or the project):

1. Which company or brand is this page for?
2. Where is its design system or brand guide? Options: files in the project (tokens/CSS/components) | I'll attach or paste it | a design-system skill or checklist exists (name it) | none, use only the general criteria below.
3. Logo files and real photos: where are they?

Then:
- If a design system or company checklist is provided, turn its rules into a checklist and walk it first. Each miss is a finding citing the rule. Take exact values (colors, type sizes, spacing, contrast numbers) only from the provided source, never from memory or older files.
- Rules the design system defines on purpose (e.g. a colored left edge, an eyebrow style, low-contrast pairs it allows for large bold text) are not findings; mention once when they hurt readability.
- No design system: say so in the report, judge only by §2-§3, and list the open brand decisions (colors, type, logo use) as questions for the user instead of inventing them.
- Missing logo or photo: labeled placeholder box, never typed or redrawn as SVG.

## 2. The AI look: what to refuse

These are defaults the model reaches for, not bans; a real brief can earn one. Reaching for one means you weren't deciding. Clusters and repetition are the signal; one tell proves little.

**Visual / structure**
- Same-size icon+heading+text cards as the page structure; cards nested in cards (always wrong); a rounded-square icon tile above every heading.
- Hero-metric template (big number, small label, stat strip); "Most popular" on the middle plan; section numbers 01/02/03 without information value.
- **Hard ban: a kicker/eyebrow label above a heading** (except when the provided design system defines an eyebrow style, see §1). Delete it; the heading carries its own weight.
- Gradient text; decorative glass/blur; purple-to-blue gradients; never violet/lavender as the page's own accent; colored `border-left/right` above 1px on cards/callouts/alerts; hard offset shadows (`4px 4px 0`) outside a genuinely neobrutalist world; zero-offset colored glows.
- Sparklines, progress rings, soft-shadow rounded rectangles standing in for real content; monospace used as a "technical" costume; Inter/system sans as the display voice with no character; emoji or unicode glyphs as icons (one icon library, one stroke weight; real product icons keep their own colors).
- Geometric masks faking organic contours; stock photos passed off as the client's product/people/place; a drawn look-alike of a real logo; invented reviews, quotes, customers or figures.
- Picking light or dark by category (pick from the use scene: who, where, ambient light); a modal for a task needing neither interruption nor protected focus.
- Everything the interface can do in neutral stays neutral: ~90-95% neutral, one accent at most for primary action, focus, links and key state.

**Page rhythm** (Persuade surfaces): the hero fills the first screen alone; each section is one or two screens tall with its heading first and a quarter-screen of air; equal left/right content edges; no caption under pictures (credits in one footer line); every visual actually renders at every width.

**Copy tells** (one is minor, clusters are the signal)
- Banned words standing in for facts: delve, tapestry, realm, embark, beacon, multifaceted, myriad, meticulous, seamless, effortless, cutting-edge, revolutionary, transformative, holistic, next-level, world-class, game-changer, unlock, unleash, empower, harness, supercharge, elevate, leverage, robust, powerful, unparalleled. Dead metaphors: landscape, ecosystem, journey, hub, "where X meets Y".
- Stock lines: "In today's fast-paced world", "Unlock the power of", "Say goodbye to", "Whether you're A or B", "Join thousands of", "It's not just X, it's Y", "Look no further", "Ready to transform your X?".
- Shapes: the -ing rider (", ensuring a smooth start"); question answered at once ("The result? Three hours back."); two-fragment headings "Twelve rooms. Three ways to stay." (cap 1); number-pair headings; contrast frames "not X but Y" (cap 2 total, incl. "rather than"); runs of negations; dry one-line closers on every paragraph; footer sign-offs; the section template (eyebrow, claim heading, lede, three cards) on every section; perfect evenness (every card the same length).
- Invented specifics as decoration ("6:12 a.m.", "Batch No. 047", "38% fewer re-runs"); polished testimonials; the default cast (Priya, Marcus, Aisha, Maya...) and default company names (Acme, Lumen, Nimbus, Apex); unsourced proof figures ("3x faster", "10,000+ teams"); response-time promises; "Since [year]" as filler; big-number metric cards whose numbers were never measured (keep the big number for measured results, turn the rest into plain text).
- Page talking about itself ("Below, you'll find", "This section shows"); leftover residue (lorem ipsum, `{{tokens}}`, markdown asterisks, `[Company Name]`); em dashes everywhere; exclamation marks; emoji bullets.
- Fix pattern: specifics come from the brief only (else a plainer line); state the positive fact alone; one sentence may run long; end on information; spend words where the brief knows most. Don't over-correct into a new uniform house style (calm-vocabulary words like "quietly, honest, steady" are virtue-word tells too; a page never calls itself honest).
- Copy rules that always hold: h1 names the category and the buyer or place in 2-8 words with one hard fact on the first screen; every heading has a noun naming a thing; buttons are a verb plus what you get (never "Learn more/Discover/Explore"); at most 2 hero actions, the main action worded identically everywhere; text people read ≥16px (when the person or their design system chose a smaller size on purpose, record it as a note, not a finding); one fact, one wording; no relative dates that go stale ("this year", "last year", 今年, 去年): write the year.

**Motion tells**
- Cards/rows fading or rising in on scroll; a fade-in on every section; one identical entrance on every section; parallax on text; scroll-jacking; random blinking/looping decoration; tilt, glow, shine sweeps; bounce or overshoot.
- Instead: one authored entrance on load, one or two remembered moments, a hover/press layer that visibly answers every control (card lift 2px, photo zoom 1.02-1.03 inside its frame, button steps 1px and presses 1px down), motion only adds to a page that's already whole and rests under reduced-motion.

## 3. CHECK an existing page (ranked review)

The render is the evidence; descriptions, DOM text and source only support it.

1. **Scope:** what's named, else the changed screens, else the top five routes. The design system from §1 (if any) comes first as agreed criteria.
2. **Lint** with the project's own lint on scoped files (record command + exit code), if it has one.
3. **Look** at each screen at 1440, 1024, 768 and 390 (open it in a browser or screenshot it) in the states that matter; run the project's a11y scanner if there is one, otherwise `scripts/audit.cjs` (every page × four widths × each language: overflow, small text, small tap targets, clipped text, heading order, duplicate ids, axe, broken links). For step 5, `scripts/keyboard.cjs` prints the Tab order with positions and checks that a menu toggle opens and Esc closes it with focus back. Both need Playwright; run them against the local build, never production. Before looking, bypass the cache for CSS/JS you just changed (for example `fetch(url, {cache: "reload"})`, then reload), or you judge the old file. Embedded preview panes may not fire real scroll events or run `requestAnimationFrame`; check scroll-driven or animated behaviour in a real browser before reporting it broken or working. An image pinned to an edge (a cut-out portrait standing on a section boundary): measure its gap to that edge at every width (it should be 0) and look for background shapes peeking out around the cut-out.
4. **Purpose:** one line per screen (mark assumed).
5. **Probe** on a local build only: keyboard path, focus after close, loading/error/empty states, reduced motion, touch width, press feedback under ~100 ms. Never click anything that writes shared data.
6. **Walk the criteria** below at each width; then the §1 design-system checklist if one was provided, and §2 (AI look).
7. **Sort** into `blocking` / `should-fix` / `note` / `dismissed`. Dismiss nitpicks, untraced hypotheticals, "I'd do it differently". Data-writing surfaces first, then by places hit. Merge repeats with a count.
8. **Mark edge cases** shown / not shown. 9. **Verdict last.**

**Severity:** blocking = user can't finish, may lose data/spend money/act irreversibly by accident (a field showing one value while the request sends another that grants access, spends or picks a recipient is blocking; otherwise should-fix); should-fix = gets there but loses time or may get an unwanted outcome; note = small inconsistency or a pattern worth settling. If it could go either way choose the milder level and say why.

**13 criteria:** 1 purpose clear on arrival; 2 one action leads; 3 visual order follows importance (blur test: name the one element that still reads first); 4 related things sit together (label closer to its own field than the next); 5 labels name the result; 6 the user knows where they are and the way back (a nav item marked as current clears or moves when the user goes elsewhere, including the logo link back to the top); 7 the screen shows what's happening (loading/saving/success/failure differ; feedback at its trigger; form errors mark the field; failed optimistic update reverts and says so); 8 mistakes hard to make and easy to fix (confirm irreversible, undo reversible, errors say what and how next to the cause and keep input; a field shows the value that will be sent); 9 asks for no more than needed (prefill known values); 10 matches the rest of the product (optical misalignment, oversized icons are findings; the same item listed twice on one page, or a nav item that duplicates two others, is a finding); 11 content holds at extremes (longest names, big numbers, translation, missing values; user-chosen identifying text wraps, never truncates); 12 works at every width (nothing essential cut off, controls reachable at 390); 13 answers the hand (press feedback ≤100 ms, motion tracks the pointer, nothing waits on an animation, focus lands where expected; evidence is measured, not a screenshot; judge focus rings from real Tab presses).

**Craft floor** (also verify): contrast body ≥4.5:1, large 3:1, controls/icons/focus 3:1 (on colored surfaces tint secondary text from that hue, never gray); shadows with offset and soft blur; tight groups, generous separation, more space above a heading than below; body measure 45-75ch, display ≤6rem, balanced headings; every state (hover, focus, active, disabled, loading, error, empty); browser surfaces themed (selection, caret, scrollbars, focus rings, tabular numerals); controls name their action, errors name problem and recovery.

**Edge cases to mark:** empty; loading and slow; error incl. failed save; partial data; very long/short content; narrowest/widest/switch width; first use vs returning with lots of data; no permission/read-only; offline; success after the main action; touch (no sticky hover, no input zoom); reduced-motion on, repeated fast actions.

**Findings format:** criterion + findable location (element by role and name, with screenshot/width, or file:line) + evidence. Taste goes to Left out. Wrong: "Spacing feels tight." Right: "Label sits 24px from its own field and 8px from the next (criterion 4, 390px)." Inferred findings are written as the check that settles them; an inferred blocking finding makes the verdict `no, pending <check>`. Fixes are stated concretely. Don't report preferences no criterion supports, or rewritten copy (flag what's unclear instead).

**Output:** first line answers the ask; ship line `Ready to ship: no. <reason> (blocking N, should-fix N, N questions)` (any blocking = no; should-fix only = `yes, with fixes`; notes only = `yes`). Then findings by bucket with how to fix, an "AI look" short list (which tells appeared, how many), edge cases not shown, questions for the person, dismissed. Last line `Coverage:` (screens, widths, probes measured, then what wasn't).

## 4. DESIGN a new page

1. **Brief:** what's sold/done, who uses it, the one main action, the real material (logo, photos, screens, prices, address, hours). Surface mode (§0). Ask for the company design system first (§1); when provided, build inside it.
2. **Write the copy first** (voice from the client's own words; h1 names the category; one hard fact above the fold; buttons verb+object; nothing invented; assumed facts marked and listed). Read it aloud to a customer: is it clear what this does?
3. **Plan screens:** one idea per section, its picture, its screens (1-2). Real photographs and real product UI where they fit; stand-ins are listed as stand-ins; never a drawn look-alike of a real thing.
4. **Build** with one system: one spacing scale (4/8/12/16/24/32/48/64/96), one type scale, one radius family, one button pair, one card style, one link look, one heading scale; tokens not one-offs.
5. **Motion:** hero entrance once, one or two remembered moments, hover/press on everything clickable, nothing driven by scroll except a deliberate moment; use ui-motion-craft for values.
6. **Check** with §3 and §2 before handing over; fix, re-look at the four widths, then report.

## 5. Commands (name a command + a target)

- **polish:** refinement, never concealed redesign. Classify each drift: missing token / one-off to replace with a shared component / conceptual mismatch / local defect; fix at the narrowest correct level. Triage: broken or blocked > missing states (loading, empty, error, success, disabled, permission) > flow/hierarchy/responsive/system drift > visual and motion inconsistency > code cleanup. Polish the whole path (neighbors' mental models, grid, type consistency, icon family, image ratios, every control state, focus order, long/missing/localized content, dead code); re-walk with mouse, keyboard, touch. Don't perfect one corner and leave the rest below the same bar.
- **bolder:** raise the named target to the conviction its neighbors already reach, in the system's own vocabulary. Commit to one decisive move, quiet everything around it. Skeleton test: strip the copy; the structure alone should still say what the section is. Reject "more effects" as the reflex.
- **quieter:** less saturation, neutrals dominant, tinted grays (never gray on color), lighter weights, thinner borders, drop decorative gradients/shadows/glows, shorter motion (10-20px, ease-out, no bounce). Quiet ≠ grayscale or generic; keep the point of view.
- **distill:** find the ONE primary goal and remove what doesn't earn its place: redundant info, extra actions, extra colors/fonts/sizes, nested cards, extra columns/steps, filler copy, dead code. Keep needed function, accessibility and decision-critical information.
- **typeset:** decide roles (heading, body, label, metadata, data) and their contrast; fewest families that make hierarchy obvious. Operate/Read: one tuned family and a fixed scale. Body ≥16px, prose 45-75ch (leading inverse to measure), tabular numerals for data, same role identical across screens, preserve zoom and user font settings.
- **layout:** squint test; group by proximity before adding containers; rhythm from tight vs generous intervals on one spacing scale; responsive is structural (reorder/collapse by importance); DOM/focus order matches visual order; test long text, empty, zoom.
- **colorize:** build roles (surfaces, text, action/focus/selection, borders, success/warning/error/info, data), not swatches; the strongest color owns a deliberate role; color is never the only code (add text/shape/icon); check contrast in all states and themes.
- **clarify:** one fact the user needs now, the next action, context, tone. Specific verb+object labels; destructive actions name the object and consequence (prefer undo; confirm button names the action, never Yes/OK/Submit). Forms: persistent labels, constraints before submission, errors say what to fix without blame. Empty states give the next action. Same noun and verb for the same concept.
- **harden:** test extremes (very long/short text, emoji, RTL, huge numbers, 1000+ items, no data), errors (offline, slow, 4xx/5xx, validation, permission, concurrent), i18n (German +30%, CJK). Fix overflow and states; keep user input on failure.
- **adapt:** rethink for the new context, don't scale pixels (desktop→mobile: single column, bottom nav, no hover dependence, bigger targets; verify on real hardware: sticky hover, tap highlight, `100dvh` not `100vh`, 16px inputs, `touch-action`, `env(safe-area-inset-*)`, overscroll).
- **optimize:** measure first (LCP, INP, CLS, bundle, frame rate), find the real bottleneck, fix, re-measure. Images: modern formats, correct sizing, lazy loading.

After any edit: re-check §2 and §3, confirm everything outside the target is unchanged, and state what you verified by looking versus what needs a real device.