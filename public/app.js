(() => {
  const POST_LINK = /^https?:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/youlovebeejay\/status\/\d+/i;

  let currentStep = 1;
  let followTapped = false;
  let canUnlock = false;
  let unlockTimer = null;

  const progressTrack = document.getElementById("progressTrack");
  const segs = Array.from(document.querySelectorAll(".progress-seg"));
  const stepLabel = document.getElementById("stepLabel");
  const stepHeading = document.getElementById("stepHeading");
  const step1Form = document.getElementById("step1Form");
  const postLinkInput = document.getElementById("postLinkInput");
  const linkError = document.getElementById("linkError");
  const step2Box = document.getElementById("step2Box");
  const followBtn = document.getElementById("followBtn");
  const unlockBtn = document.getElementById("unlockBtn");
  const step3Box = document.getElementById("step3Box");
  const guideContainer = document.getElementById("guideContainer");
  const scrollCue = document.getElementById("scrollCue");

  function setStep(next) {
    currentStep = next;
    progressTrack.setAttribute("aria-valuenow", String(next));
    segs.forEach((seg) => {
      const n = Number(seg.dataset.seg);
      seg.classList.toggle("active", n <= next);
    });
    stepLabel.textContent = "STEP " + next + " OF 3";
    stepHeading.textContent =
      next === 1 ? "drop a post link" : next === 2 ? "follow @youlovebeejay" : "unlocked 🎉";

    step1Form.hidden = next !== 1;
    step2Box.hidden = next !== 2;
    step3Box.hidden = next !== 3;
    guideContainer.hidden = next !== 3;

    if (next === 3) {
      initReveal();
    }
    updateScrollCue();
  }

  step1Form.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = postLinkInput.value.trim();
    if (!POST_LINK.test(val)) {
      linkError.textContent = "please paste a valid @youlovebeejay post link (x.com/youlovebeejay/status/...).";
      linkError.hidden = false;
      postLinkInput.setAttribute("aria-invalid", "true");
      return;
    }
    linkError.hidden = true;
    postLinkInput.removeAttribute("aria-invalid");
    setStep(2);
  });

  postLinkInput.addEventListener("input", () => {
    if (!linkError.hidden) {
      linkError.hidden = true;
      postLinkInput.removeAttribute("aria-invalid");
    }
  });

  function enableUnlock() {
    if (canUnlock) return;
    canUnlock = true;
    unlockBtn.disabled = false;
  }

  followBtn.addEventListener("click", () => {
    followTapped = true;
    if (unlockTimer) window.clearTimeout(unlockTimer);
    unlockTimer = window.setTimeout(enableUnlock, 2000);
  });

  document.addEventListener("visibilitychange", () => {
    if (followTapped && document.visibilityState === "visible") {
      enableUnlock();
    }
  });

  window.addEventListener("focus", () => {
    if (followTapped) enableUnlock();
  });

  unlockBtn.addEventListener("click", () => {
    if (!canUnlock) return;
    setStep(3);
  });

  // Copy bind code buttons
  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {}
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
    return ok;
  }

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const code = btn.dataset.copy || "106026824";
      await copyText(code);
      btn.textContent = "Copied!";
      btn.classList.add("copied");
      window.setTimeout(() => {
        btn.textContent = "Copy";
        btn.classList.remove("copied");
      }, 2000);
    });
  });

  // Scroll reveal for unlocked guide
  function initReveal() {
    const items = Array.from(document.querySelectorAll("#guideContainer .reveal"));
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    items.forEach((el) => io.observe(el));
  }

  // Floating scroll cue
  function updateScrollCue() {
    const atTop = window.scrollY < 40;
    const moreBelow = document.documentElement.scrollHeight - window.innerHeight > 60;
    scrollCue.hidden = !(atTop && moreBelow);
  }

  scrollCue.addEventListener("click", () => {
    window.scrollBy({ top: Math.round(window.innerHeight * 0.72), behavior: "smooth" });
  });

  window.addEventListener("scroll", updateScrollCue, { passive: true });
  window.addEventListener("resize", updateScrollCue);
  window.addEventListener("load", updateScrollCue);
  document.querySelectorAll("img").forEach((img) => {
    if (!img.complete) img.addEventListener("load", updateScrollCue, { once: true });
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(updateScrollCue).catch(() => {});
  }
  updateScrollCue();
})();
