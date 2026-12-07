const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const disabled = new URLSearchParams(window.location.search).has("noanim");
if (disabled) document.documentElement.classList.add("motion-off");

const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

function splitLinesOnce(element) {
    if (element.classList.contains("has-split-lines")) return;
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);

    const words = [];
    textNodes.forEach((node) => {
        if (!node.data.trim()) return;
        const fragment = document.createDocumentFragment();
        node.data.split(/(\s+)/).filter(Boolean).forEach((part) => {
            if (/^\s+$/.test(part)) {
                fragment.append(document.createTextNode(part));
                return;
            }
            const span = document.createElement("span");
            span.className = "split-word";
            span.textContent = part;
            words.push(span);
            fragment.append(span);
        });
        node.replaceWith(fragment);
    });

    element.classList.add("has-split-lines");
    measureLineDelays(element);
}

function measureLineDelays(element) {
    const words = element.querySelectorAll(".split-word");
    const rows = new Map();
    words.forEach((word) => {
        const row = word.offsetTop;
        if (!rows.has(row)) rows.set(row, rows.size);
        const delay = Math.min(rows.get(row), 6) * 60;
        word.style.setProperty("--line-delay", `${delay}ms`);
    });
}

function tagPostBlocks() {
    const blocks = document.querySelectorAll(
        ".post-content [data-lang] > :is(p, h2, h3, blockquote, ul, ol, pre), .post-content > :is(p, h2, h3, blockquote, ul, ol, pre)"
    );
    blocks.forEach((block, index) => {
        if (!block.hasAttribute("data-reveal")) {
            block.setAttribute("data-reveal", String(index % 2));
        }
    });
}

function setupReveals() {
    tagPostBlocks();

    const targets = Array.from(document.querySelectorAll("[data-reveal]"));
    if (!targets.length) return;

    const lineTargets = targets.filter((el) => el.hasAttribute("data-reveal-lines"));
    lineTargets.forEach(splitLinesOnce);

    targets.forEach((el) => {
        const step = Math.min(Number(el.dataset.reveal) || 0, 4);
        el.style.setProperty("--reveal-delay", `${step * 35}ms`);
    });

    document.documentElement.classList.add("motion-ready");

    const replay = document.querySelector("[data-reveal-replay]") !== null
        || document.querySelector(".academic-blog") !== null;

    const entrance = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            el.classList.remove("is-hiding", "reveal-exit-top");
            el.classList.add("is-revealed");
            if (!replay) entrance.unobserve(el);
        });
    }, { threshold: 0.04 });

    const exit = replay ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting || reducedMotion.matches) return;
            const el = entry.target;
            if (!el.classList.contains("is-revealed")) return;
            // Ignore hidden bilingual blocks that have no rendered box.
            const rect = entry.boundingClientRect;
            if (rect.width === 0 && rect.height === 0) return;

            el.classList.remove("is-revealed");
            el.classList.add("is-hiding");
            el.classList.toggle("reveal-exit-top", rect.bottom < 0);
        });
    }, { rootMargin: "24px 0px" }) : null;

    requestAnimationFrame(() => {
        targets.forEach((el) => {
            entrance.observe(el);
            if (exit) exit.observe(el);
        });
    });

    // Recompute visual line rows only when viewport width changes.
    let lastWidth = window.innerWidth;
    let resizeTimer;
    window.addEventListener("resize", () => {
        if (window.innerWidth === lastWidth) return;
        lastWidth = window.innerWidth;
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            lineTargets.forEach(measureLineDelays);
        }, 160);
    }, { passive: true });

    // Re-sync visible post blocks cleanly when toggling EN / 中文.
    window.addEventListener("blog:langchange", () => {
        const visibleBlock = document.querySelector(".post-content [data-lang]:not([hidden])");
        if (!visibleBlock) return;
        const blocks = Array.from(visibleBlock.querySelectorAll("[data-reveal]"));
        blocks.forEach((el) => {
            el.classList.remove("is-revealed", "is-hiding", "reveal-exit-top");
        });
        requestAnimationFrame(() => {
            blocks.forEach((el) => {
                const rect = el.getBoundingClientRect();
                if (rect.top < window.innerHeight && rect.bottom > 0) {
                    el.classList.add("is-revealed");
                }
            });
        });
    });

    reducedMotion.addEventListener("change", () => {
        if (!reducedMotion.matches) return;
        entrance.disconnect();
        exit?.disconnect();
        document.documentElement.classList.remove("motion-ready");
        targets.forEach((el) => el.classList.remove("is-revealed", "is-hiding", "reveal-exit-top"));
    });
}

async function setupSmoothWheel() {
    const { default: Lenis } = await import("https://cdn.jsdelivr.net/npm/lenis@1.3.30/dist/lenis.min.mjs");
    if (reducedMotion.matches || !finePointer.matches) return;

    const lenis = new Lenis({
        autoRaf: true,
        lerp: 0.11,
        wheelMultiplier: 0.95,
        stopInertiaOnNavigate: true
    });

    function handleAnchorClick(event) {
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest("a[href]");
        if (!link || !link.hash) return;
        if (link.origin !== location.origin || link.pathname !== location.pathname) return;

        const id = decodeURIComponent(link.hash.slice(1));
        const target = id ? document.getElementById(id) : null;
        if (!target) return;

        event.preventDefault();
        const offset = id === "top" ? 0 : -20;
        lenis.scrollTo(target, { offset, duration: 0.9, easing: easeOutExpo });
        if (id !== "top") {
            history.pushState(null, "", "#" + encodeURIComponent(id));
        } else if (location.hash) {
            history.pushState(null, "", location.pathname + location.search);
        }
    }
    document.addEventListener("click", handleAnchorClick);

    const viewer = document.querySelector(".photo-viewer");
    let dialogObserver = null;
    if (viewer) {
        dialogObserver = new MutationObserver(() => {
            if (viewer.open) lenis.stop();
            else lenis.start();
        });
        dialogObserver.observe(viewer, { attributes: true, attributeFilter: ["open"] });
        if (viewer.open) lenis.stop();
    }

    function disableSmoothing() {
        if (!reducedMotion.matches && finePointer.matches) return;
        dialogObserver?.disconnect();
        document.removeEventListener("click", handleAnchorClick);
        lenis.destroy();
        reducedMotion.removeEventListener("change", disableSmoothing);
        finePointer.removeEventListener("change", disableSmoothing);
    }
    reducedMotion.addEventListener("change", disableSmoothing);
    finePointer.addEventListener("change", disableSmoothing);
}

if (!disabled && !reducedMotion.matches) {
    if ("IntersectionObserver" in window) setupReveals();
    if (finePointer.matches) {
        setupSmoothWheel().catch(() => {
            // Native scrolling remains available if the optional library cannot load.
        });
    }
}
