// 1. Find the page elements we need.
//    [...document.querySelectorAll(...)] turns the list into a real array.
const story = document.querySelector(".story");
const chapters = [...document.querySelectorAll(".chapter")];
const dots = [...document.querySelectorAll(".dot")];
const barFill = document.querySelector(".bar-fill");
const chapterNow = document.querySelector("#chapter-now");

// 2. Does the user want less motion?
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 3. The chapter numbers, for the "01 / 05" text in the top bar.
const chapterLabels = ["01", "02", "03", "04", "05"];

// ---------- Task 15: count up when a chapter appears ----------
function countUp(element) {
  const target = Number(element.dataset.target);

  // Reduced motion: show the final number immediately.
  if (reduceMotion) {
    element.textContent = target;
    return;
  }

  const duration = 1400; // milliseconds
  const startTime = performance.now();

  function step(now) {
    // How far are we? 0 at the start, 1 at the end.
    const progress = Math.min((now - startTime) / duration, 1);
    element.textContent = Math.round(progress * target);

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

const countObserver = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        countUp(entry.target);
        countObserver.unobserve(entry.target); // run once only
      }
    });
  },
  { threshold: 0.5 }
);

document.querySelectorAll(".count").forEach(function (element) {
  countObserver.observe(element);
});

// ---------- Task 14: highlight the active dot ----------
const dotObserver = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        const index = chapters.indexOf(entry.target);

        // Remove the highlight from every dot.
        dots.forEach(function (dot) {
          dot.classList.remove("is-active");
        });

        // Add it to the dot of this chapter.
        dots[index].classList.add("is-active");

        // Update the "01 / 05" text in the top bar.
        chapterNow.textContent = chapterLabels[index];
      }
    });
  },
  { threshold: 0.6 }
);

chapters.forEach(function (chapter) {
  dotObserver.observe(chapter);
});

// ---------- Task 16: fill the progress bar while scrolling ----------
function updateBar() {
  const maxScroll = story.scrollHeight - story.clientHeight;
  const percent = maxScroll > 0 ? (story.scrollTop / maxScroll) * 100 : 0;
  barFill.style.width = percent + "%";
}

story.addEventListener("scroll", updateBar);
updateBar();

// ---------- Keyboard: PageUp / PageDown move one chapter ----------
document.addEventListener("keydown", function (event) {
  if (event.key !== "PageDown" && event.key !== "PageUp") {
    return;
  }

  event.preventDefault();

  // Which chapter are we on now?
  let current = 0;
  chapters.forEach(function (chapter, index) {
    if (chapter.offsetTop - 30 <= story.scrollTop) {
      current = index;
    }
  });

  const next = event.key === "PageDown" ? current + 1 : current - 1;
  const safe = Math.min(Math.max(next, 0), chapters.length - 1);

  chapters[safe].scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
  });
});
