const tocNav = document.querySelector("[data-toc]");

if (tocNav) {
    const aside = tocNav.closest(".page-toc");
    const list = tocNav.querySelector("ul");
    const isAuto = tocNav.hasAttribute("data-toc-auto");

    let indicator = null;
    let links = [];
    let targets = [];
    let currentActive = null;
    let ticking = false;

    function ensureIndicator() {
        if (!list) return null;
        let el = list.querySelector(".toc-indicator");
        if (!el) {
            el = document.createElement("span");
            el.className = "toc-indicator";
            el.setAttribute("aria-hidden", "true");
            list.appendChild(el);
        }
        return el;
    }

    function moveIndicator(activeLink) {
        if (!indicator || !activeLink || !list) return;
        const top = activeLink.offsetTop;
        const height = activeLink.offsetHeight;
        if (!height) {
            indicator.style.opacity = "0";
            return;
        }
        indicator.style.transform = `translateY(${top}px)`;
        indicator.style.height = `${height}px`;
        indicator.style.opacity = "1";
    }

    function setActive(activeLink, force = false) {
        if (!force && activeLink === currentActive) return;
        currentActive = activeLink;
        links.forEach((link) => {
            if (link === activeLink) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
        });
        moveIndicator(activeLink);
    }

    function updateActive() {
        ticking = false;
        if (!targets.length) return;
        if (window.scrollY < 40) {
            setActive(targets[0].link);
            return;
        }
        const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
        if (nearBottom) {
            setActive(targets[targets.length - 1].link);
            return;
        }
        let current = targets[0];
        for (const item of targets) {
            if (item.section.getBoundingClientRect().top <= 140) current = item;
            else break;
        }
        setActive(current.link);
    }

    function scheduleUpdate() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(updateActive);
    }

    function handleResize() {
        if (currentActive) moveIndicator(currentActive);
        scheduleUpdate();
    }

    function rebuild() {
        currentActive = null;
        if (isAuto && list) {
            list.innerHTML = "";
            const activeBlock = document.querySelector(".post-content [data-lang]:not([hidden])")
                || document.querySelector(".post-content");
            const headings = activeBlock
                ? Array.from(activeBlock.querySelectorAll("h2[id], h3[id]"))
                : [];

            if (headings.length >= 2) {
                headings.forEach((heading, index) => {
                    const item = document.createElement("li");
                    if (heading.tagName === "H3") item.className = "toc-sub";
                    const link = document.createElement("a");
                    link.href = "#" + heading.id;
                    link.textContent = heading.textContent.trim();
                    if (index === 0) link.setAttribute("aria-current", "location");
                    item.appendChild(link);
                    list.appendChild(item);
                });
                if (aside) aside.hidden = false;
            } else {
                if (aside) aside.hidden = true;
            }
        }

        tocNav.classList.add("toc-enhanced");
        indicator = ensureIndicator();
        links = Array.from(tocNav.querySelectorAll('a[href^="#"]'));
        targets = links
            .map((link) => {
                const id = decodeURIComponent(link.getAttribute("href").slice(1));
                const section = document.getElementById(id);
                return section ? { link, section } : null;
            })
            .filter(Boolean);

        links.forEach((link) => {
            link.addEventListener("click", () => setActive(link));
        });

        requestAnimationFrame(updateActive);
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("blog:langchange", rebuild);
    rebuild();
}
