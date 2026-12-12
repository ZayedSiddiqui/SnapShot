# SnapStory — River Clean-up Story Page

A five-chapter story page for a charity river-cleaning campaign. Each chapter
fills the screen and snaps into place while you scroll. A bar shows reading
progress. Key numbers count up when their chapter appears.

Plain HTML, CSS and JavaScript. No libraries, no build tools, no install step.

---

## 1. The case study in simple words

**Topic:** CSS scroll snap, sticky elements, viewport units and reduced motion.

**Scenario:** A charity cleaned a river. It wants to tell that story in five
short chapters. The communications team wants a full-screen, swipe-friendly page
that works on phones and needs no heavy animation library.

**Problem statement:** Build a story page with five full-screen chapters that
snap into place while scrolling, a progress indicator that follows the reader,
and small effects that respect users who prefer less motion.

**What the page must do:**

| Requirement | How this project does it |
|---|---|
| Five chapters: heading, paragraph, background gradient and a key figure | Five `<section class="chapter">` blocks, each with an eyebrow, a title, text and a big number |
| Snapping on the container, `scroll-snap-align` on the chapters | `scroll-snap-type: y mandatory` on `.story`, `scroll-snap-align: start` on `.chapter` |
| Side navigation of five dots that links to each chapter and shows the current one | `<nav class="dots">` with five `<a href="#chN">` links, marked by `IntersectionObserver` |
| Each chapter fills the screen with `100dvh`, fallback `100vh` | `height: 100vh; height: 100dvh;` |
| Key figure counts up once from zero | `requestAnimationFrame` started by `IntersectionObserver` |
| CSS for snapping and sticky positioning | `.story` and `.topbar` |
| `IntersectionObserver` for the dot and the counter | Two observers in `script.js` |
| Reduced motion shows final values immediately | Media query in CSS, `matchMedia` check in JS |
| PageUp / PageDown and links work, focus is visible | Key handler in JS, `:focus-visible` rules, skip link |

---

## 2. Files

```
index.html   the content: bar, five chapters, five dots
style.css    the look: colours, snapping, sticky bar, dots, media queries
script.js    the behaviour: counter, active dot, progress bar, keys
images/      one photo for each chapter: ch1.jpg to ch5.jpg
README.md    this explanation
```

## 3. How to run it

Double-click `index.html`. That is all. To see it on your phone on the same
network, run `python3 -m http.server 8080` in this folder and open the address.

---

## 4. The HTML, explained

```html
<a class="skip-link" href="#ch1">Skip to the story</a>
```
A hidden link. When a keyboard user presses Tab first, this link appears and
lets them jump past the top bar. It is a small, standard accessibility help.

```html
<main class="story" tabindex="0" aria-label="River story chapters">
```
- `main` holds the story.
- `tabindex="0"` lets a keyboard user focus this box with Tab.
- `aria-label` gives it a name for screen readers.

```html
<header class="topbar">
  <a class="logo" href="#ch1">Snap<span>Story</span></a>
  <p class="chapter-count">
    <span id="chapter-now">01</span>
    <span class="slash" aria-hidden="true">/</span>
    <span>05</span>
  </p>
  <div class="bar"><div class="bar-fill"></div></div>
</header>
```
The sticky bar. It holds:
- the logo, which is also a link back to chapter 1,
- the chapter counter (`01 / 05`). JavaScript changes only the first number,
- the progress line. `.bar` is the grey track, `.bar-fill` is the mint line whose
  width JavaScript sets.

`aria-hidden="true"` on the slash stops screen readers from reading "/" aloud.

```html
<section class="chapter ch1" id="ch1">
  <div class="chapter-inner">
    <div class="copy">
      <p class="eyebrow">Chapter 1 · The problem</p>
      <h1>The river was full of rubbish</h1>
      <p class="text">...</p>
    </div>
    <div class="side">
      <figure class="photo">
        <img src="images/ch1.jpg"
             alt="Plastic bottles and bags washed up on the bank of Green River"
             width="1000" height="666" decoding="async" />
      </figure>
      <p class="figure">
        <span class="count" data-target="12">0</span>
        <span class="unit">tonnes</span>
        <span class="figure-label">of waste removed by our team</span>
      </p>
    </div>
  </div>
</section>
```
One chapter:
- `id="ch1"` is the target of the first dot and of the skip link.
- `class="ch1"` gives this chapter its own gradient.
- `.chapter-inner` holds two boxes: the words, and the `.side` column. The
  `.side` column holds the photo and the figure. On wide screens CSS puts the
  words and that column side by side; on a phone they stack.
- `alt` describes the photo in words, for a reader who cannot see it. It is not
  a caption and it does not start with "image of".
- `width` and `height` tell the browser the shape of the photo before it loads,
  so the text does not jump down when the photo arrives.
- `loading="lazy"` lets the browser wait to load a photo until the reader gets
  near it. Chapter 1 has no lazy loading, because it is on the first screen.
- Every photo is a JPEG of about 150–250 KB. Small files keep the page quick on
  a phone.
- `data-target="12"` holds the final number for JavaScript. The visible text
  starts at `0`, so the reader never sees the final number before it counts.
- The first chapter uses `<h1>`; the others use `<h2>`. A page should have one
  main heading.

```html
<a class="dot" href="#ch2">
  <span class="dot-mark" aria-hidden="true"></span>
  <span class="dot-label">2 · What we found</span>
</a>
```
One dot is a link. The small circle is `.dot-mark` (hidden from screen readers,
because it means nothing). The name in `.dot-label` is real text, so screen
readers and keyboard users get a proper name, and it shows on hover.

---

## 5. The CSS, explained

```css
:root { --paper: #f6f1e7; --accent: #7fe3c4; --bar-height: 4.25rem; ... }
```
Variables (also called tokens). Write a value once, use it everywhere with
`var(--name)`. Change one line and the whole page follows.

```css
*, *::before, *::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
```
Removes the browser's default spacing. `border-box` makes padding count inside
the width, so sizes stay predictable.

```css
html, body { height: 100%; overflow: hidden; }
```
The page itself must not scroll. Only the story box scrolls. This stops the
page from moving behind the snap container.

```css
.story {
  height: 100vh;
  height: 100dvh;
  overflow-y: auto;
  scroll-snap-type: y mandatory;
  scroll-behavior: smooth;
}
```
- A fixed height is needed: the box that scrolls must have a height.
- The second `height` line wins in modern browsers; old ones keep `100vh`.
- `scroll-snap-type: y mandatory` means: snap on the vertical axis, always stop
  on a snap point.

```css
.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  height: var(--bar-height);
  margin-bottom: calc(var(--bar-height) * -1);
  pointer-events: none;
}
.topbar > * { pointer-events: auto; }
```
- `position: sticky; top: 0` keeps the bar at the top while the story scrolls.
- The negative `margin-bottom` pulls the next element up by the bar's height.
  The bar takes no space in the layout, so every chapter stays exactly one
  screen tall. The chapters pay for the bar with `padding-top` instead.
- `pointer-events: none` lets clicks pass through the bar to the text under it.
  The children switch it back on, so the logo still works.

```css
.chapter {
  height: 100vh;
  height: 100dvh;
  scroll-snap-align: start;
  padding-top: calc(var(--bar-height) + clamp(0.5rem, 3vh, 2rem));
  padding-right: calc(var(--rail) + clamp(1rem, 4vw, 3rem));
}
```
- One screen tall, and its top edge is a snap point.
- Padding keeps the text clear of the bar and the dots.
- `clamp(min, ideal, max)` grows with the screen but stops at a limit.

```css
.ch1 {
  background-image:
    radial-gradient(120% 90% at 12% 8%, rgba(31, 122, 138, 0.55), transparent 62%),
    linear-gradient(160deg, #06181c, #0c2f38 55%, #051215);
}
```
Two gradients on one element: a soft glow on top of a base gradient. The first
layer is painted above the second.

```css
.chapter-inner {
  display: grid;
  gap: clamp(1.25rem, 4vh, 2.5rem);
  align-items: center;
}
```
One column by default: words, then figure.

```css
.side { display: flex; flex-direction: column; gap: clamp(1rem, 2.5vh, 1.75rem); }
.photo img { width: 100%; height: clamp(6.5rem, 18vh, 13rem); object-fit: cover; }
```
The photo and the figure share one column, so they stay together when the
screen changes. `object-fit: cover` keeps the photo's true shape and crops the
edges instead of squeezing it. The height uses `clamp()`, so the photo is small
on a short screen and large on a tall one, and the chapter always fits one
screen.

```css
@media (min-width: 56rem) {
  .chapter-inner { grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr); }
  .figure { border-top: 0; border-left: 1px solid var(--faint); }
  .photo img { height: clamp(9rem, 26vh, 17rem); }
}
```
On wide screens: two columns, and the figure gets a line on its left instead of
on top. `minmax(0, …)` stops long words from breaking the grid.

```css
.chapter h1, .chapter h2 {
  font-family: var(--serif);
  font-size: clamp(1.85rem, 4.6vw, 3.6rem);
  text-wrap: balance;
}
```
Serif titles. `text-wrap: balance` stops a lonely last word on its own line.

```css
.count { font-variant-numeric: tabular-nums; }
```
Every digit gets the same width, so the number does not shake while counting.

```css
.dots { position: fixed; top: 50%; transform: translateY(-50%); }
```
`fixed` keeps the dots on screen at all times. `translateY(-50%)` moves them up
by half their height, so they sit in the true middle.

```css
.dot.is-active .dot-mark { background: var(--accent); transform: scale(1.55); }
```
The current dot. `.dot.is-active` means: an element that has both classes.

```css
.dot-label { position: absolute; opacity: 0; }
.dot:hover .dot-label,
.dot:focus-visible .dot-label { opacity: 1; }
```
The name is always in the page but invisible. It appears on hover, and on
keyboard focus. `focus-visible` shows it for keyboard users only.

```css
:where(a, .story):focus-visible { outline: 2px solid var(--accent); }
```
One visible focus ring for every link and for the story box.

```css
@media (max-height: 34rem) {
  .story { scroll-snap-type: y proximity; }
  .chapter { height: auto; min-height: 100dvh; }
  ...smaller type...
}
```
A phone on its side, or a very short window. Content gets smaller, chapters may
grow taller than the screen, and snapping becomes gentle (`proximity`) so the
reader is not thrown back to the top of a tall chapter.

```css
@media (prefers-reduced-motion: reduce) {
  .story { scroll-behavior: auto; }
  .dot-mark, .dot-label, .cta, .skip-link { transition: none; }
}
```
The system setting reaches CSS as this media query. Jumps become instant and
the small transitions stop.

---

## 6. The JavaScript, explained

```js
const chapters = [...document.querySelectorAll(".chapter")];
```
`querySelectorAll` returns a list. The spread `[... ]` turns it into a normal
array, so we can use `indexOf` and `forEach` on it easily.

```js
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
```
Reads the same system setting in JavaScript. `.matches` is `true` when the user
asked for less motion.

```js
const chapterLabels = ["01", "02", "03", "04", "05"];
```
The two-digit labels for the top bar. Simple array, simple lookup.

### The counter

```js
function countUp(element) {
  const target = Number(element.dataset.target);
```
`dataset.target` reads `data-target` from the HTML. `Number()` turns "12" into
the number 12.

```js
  if (reduceMotion) { element.textContent = target; return; }
```
Reduced motion: write the final value at once and stop.

```js
  const duration = 1400;
  const startTime = performance.now();
```
The animation lasts 1400 ms. `performance.now()` is a precise clock.

```js
  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    element.textContent = Math.round(progress * target);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
```
- `progress` runs from 0 to 1. `Math.min(..., 1)` stops it at 1.
- The shown number is `progress * target`, rounded.
- `requestAnimationFrame` asks the browser to call `step` again before the next
  screen update. That is a smooth, cheap animation.

```js
const countObserver = new IntersectionObserver(callback, { threshold: 0.5 });
```
Watches when an element enters the screen. `threshold: 0.5` means: tell me when
half of it is visible.

```js
if (entry.isIntersecting) {
  countUp(entry.target);
  countObserver.unobserve(entry.target);
}
```
Start the count, then stop watching. The number runs once only.

### The active dot and the counter text

```js
const index = chapters.indexOf(entry.target);
dots.forEach(function (dot) { dot.classList.remove("is-active"); });
dots[index].classList.add("is-active");
chapterNow.textContent = chapterLabels[index];
```
`indexOf` gives the position of this chapter in the array (0 to 4). The same
index picks the matching dot and the matching label, so the dot and the
`01 / 05` text always agree.

### The progress bar

```js
function updateBar() {
  const maxScroll = story.scrollHeight - story.clientHeight;
  const percent = maxScroll > 0 ? (story.scrollTop / maxScroll) * 100 : 0;
  barFill.style.width = percent + "%";
}
story.addEventListener("scroll", updateBar);
```
`scrollHeight` is the full content height, `clientHeight` is the visible height.
Their difference is how far the page can scroll. `scrollTop` is how far it has
scrolled. The bar width is that ratio in percent.

### The keyboard

```js
document.addEventListener("keydown", function (event) {
  if (event.key !== "PageDown" && event.key !== "PageUp") return;
  event.preventDefault();
```
Listen for keys. Ignore all keys except PageDown and PageUp. `preventDefault()`
stops the browser's own scrolling, so only our code moves the page.

```js
  let current = 0;
  chapters.forEach(function (chapter, index) {
    if (chapter.offsetTop - 30 <= story.scrollTop) current = index;
  });
```
`offsetTop` is the distance of a chapter from the top of the story box. The loop
keeps the last chapter that has started, so `current` is where we are.

```js
  const next = event.key === "PageDown" ? current + 1 : current - 1;
  const safe = Math.min(Math.max(next, 0), chapters.length - 1);
  chapters[safe].scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
```
Move one chapter, keep the number inside the list, then scroll to it.
`scrollIntoView` also lets the snap rule finish the movement.

---

## 7. Tasks 13–18 in this project

- **Task 13:** `.story` has `height: 100dvh` and `overflow-y: auto`, with five
  sections inside.
- **Task 14:** `.dots` is fixed and has five anchor links. One
  `IntersectionObserver` adds `is-active` to the right dot and updates `01 / 05`.
- **Task 15:** `countUp()` uses `requestAnimationFrame`. The observer starts it
  once and then stops watching that number.
- **Task 16:** `.topbar` uses `position: sticky; top: 0` and a negative bottom
  margin, so it stays visible above every chapter without taking layout space.
- **Task 17:** the `prefers-reduced-motion` media query removes smooth scrolling
  and transitions. `reduceMotion` in the JavaScript writes final numbers at once
  and uses `behavior: "auto"`.
- **Task 18:** test at 320–390 px wide and at 1440 px wide. On a phone the text
  is one column with the figure below; on desktop the words sit left and the
  figure right, with larger type.

---

## 8. Answers to the analytical questions

**Q7. `mandatory` vs `proximity`, and when is `mandatory` a problem?**
`mandatory` means the scroll can never stop between snap points: every scroll
finishes on a chapter. `proximity` snaps only when the reader stops near a snap
point, and lets the page rest anywhere else. `mandatory` is a problem when a
chapter is taller than the screen, because the reader can never rest halfway
down it: each small scroll springs back to the chapter top. It also fights
find-in-page, screen readers and anchor jumps, which move the page to positions
that are not snap points.

**Q8. Why `100dvh` instead of `100vh` on mobile?**
`100vh` uses the tallest possible viewport, as if the browser's address bar were
hidden. On a phone the bar is visible for most of a reading session, so a
`100vh` chapter is taller than the visible area, and its bottom edge is cut off.
`100dvh` is the dynamic height: it follows the bar as it shows and hides. The
`100vh` line stays before it as a fallback for old browsers.

**Q9. How can scroll snapping make a page harder to use, and how did you reduce
that risk?**
Risks: content can be trapped if a chapter is taller than the screen; small
scrolls jump; a fast flick can skip a chapter; and forced smooth movement is
uncomfortable for some readers. This project reduces the risk by:
- keeping every chapter short enough to fit one screen,
- switching to `proximity` and allowing taller chapters below `34rem` of height,
- adding PageUp/PageDown keys, a skip link and a visible focus ring,
- keeping real anchor links, so the dots and the address bar still work,
- turning smooth scrolling and all counting animations off for users who ask for
  less motion.

---

## 9. Put it on GitHub (for submission)

```bash
git init
git add index.html style.css script.js images README.md
git commit -m "SnapStory charity story page"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/snapstory.git
git push -u origin main
```

For a live link: on GitHub open **Settings → Pages**, choose branch `main` and
folder `/ (root)`, then Save. The address looks like
`https://YOUR-NAME.github.io/snapstory/`.
