const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const disabled = new URLSearchParams(window.location.search).has("noanim");
if (disabled) document.documentElement.classList.add("motion-off");

function revealLines(element, delay) {
    // Keep the existing inline markup and wrapping while measuring visual rows.
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);

    const words = [];
    const replacements = textNodes.map((node) => {
        const fragment = document.createDocumentFragment();
        const nodes = node.data.split(/(\s+)/).filter(Boolean).map((part) => {
            if (/^\s+$/.test(part)) return document.createTextNode(part);
            const word = document.createElement("span");
            word.textContent = part;
            words.push(word);
            return word;
        });
        fragment.append(...nodes);
        node.replaceWith(fragment);
        return { node, nodes };
    });

    const rows = new Map();
    const animations = words.map((word) => {
        // offsetTop groups inline words on a row without rounding transformed viewport positions.
        const row = word.offsetTop;
        if (!rows.has(row)) rows.set(row, rows.size);
        return word.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 430,
            delay: delay + Math.min(rows.get(row), 5) * 55,
            easing: "ease-out",
            fill: "backwards"
        });
    });

    function restore() {
        replacements.forEach(({ node, nodes }) => {
            if (!nodes.length) return;
            nodes[0].replaceWith(node);
            nodes.slice(1).forEach((part) => part.remove());
        });
    }

    return { animations, restore };
}

function setupReveals() {
    const targets = document.querySelectorAll("[data-reveal]");
    if (!targets.length) return;

    const replay = document.querySelector("[data-reveal-replay]") !== null;
    const active = new Map();

    const entrance = new IntersectionObserver((entries) => {
        entries.forEach(({ target, isIntersecting }) => {
            if (!isIntersecting || !target.classList.contains("reveal-pending")) return;
            target.classList.remove("reveal-pending");
            if (!replay) entrance.unobserve(target);
            if (reducedMotion.matches || target.matches(":focus-within")) return;

            const delay = (Number(target.dataset.reveal) || 0) * 55;
            const rise = target.hasAttribute("data-reveal-image") ? 18 : 11;
            const lines = target.hasAttribute("data-reveal-lines") ? revealLines(target, delay) : null;
            const animations = lines?.animations || [];
            animations.push(target.animate([
                { opacity: lines ? 1 : 0, translate: `0 ${rise}px` },
                { opacity: 1, translate: "0 0" }
            ], {
                duration: 570,
                delay,
                easing: "cubic-bezier(0.18, 0.78, 0.25, 1)",
                fill: "backwards"
            }));

            function reset() {
                active.delete(target);
                lines?.restore();
                animations.forEach((animation) => animation.cancel());
            }

            active.set(target, reset);
            Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
                if (active.get(target) === reset) reset();
            });
        });
    });

    const exit = replay ? new IntersectionObserver((entries) => {
        entries.forEach(({ target, isIntersecting }) => {
            if (isIntersecting || reducedMotion.matches) return;
            active.get(target)?.();
            target.classList.add("reveal-pending");
        });
    }, { rootMargin: "24px 0px" }) : null;

    targets.forEach((target) => {
        target.classList.add("reveal-pending");
        entrance.observe(target);
        if (exit) exit.observe(target);
    });

    reducedMotion.addEventListener("change", () => {
        if (!reducedMotion.matches) return;
        entrance.disconnect();
        exit?.disconnect();
        targets.forEach((target) => target.classList.remove("reveal-pending"));
        active.forEach((reset) => reset());
    });
}

async function setupSmoothWheel() {
    const { default: Lenis } = await import("https://cdn.jsdelivr.net/npm/lenis@1.3.30/dist/lenis.min.mjs");
    if (reducedMotion.matches || !finePointer.matches) return;

    const lenis = new Lenis({
        autoRaf: true,
        lerp: 0.21,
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
        lenis.scrollTo(target, { offset, duration: 0.8 });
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
    if ("IntersectionObserver" in window && "animate" in Element.prototype) setupReveals();
    if (finePointer.matches) {
        setupSmoothWheel().catch(() => {
            // Native scrolling remains available if the optional library cannot load.
        });
    }
}
