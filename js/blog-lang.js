const langSwitch = document.querySelector("[data-lang-switch]");

if (langSwitch) {
    const STORAGE_KEY = "blog-lang";
    const buttons = Array.from(langSwitch.querySelectorAll("[data-set-lang]"));
    const blocks = Array.from(document.querySelectorAll(".post-content [data-lang]"));
    const hasBilingualContent = blocks.some((b) => b.dataset.lang === "zh")
        && blocks.some((b) => b.dataset.lang === "en");

    const isPostPage = document.querySelector(".post-content") !== null;

    // On post pages with only one language, keep the toggle hidden.
    if (isPostPage && !hasBilingualContent) {
        langSwitch.hidden = true;
    } else {
        langSwitch.hidden = false;

        function resolveInitialLang() {
            const param = new URLSearchParams(window.location.search).get("lang");
            if (param === "zh" || param === "en") return param;
            try {
                const saved = localStorage.getItem(STORAGE_KEY);
                if (saved === "zh" || saved === "en") return saved;
            } catch {
                // Ignore storage restrictions.
            }
            return langSwitch.dataset.defaultLang === "zh" ? "zh" : "en";
        }

        function applyLang(lang, persist) {
            const normalized = lang === "en" ? "en" : "zh";
            document.documentElement.lang = normalized === "en" ? "en" : "zh-Hans";

            buttons.forEach((btn) => {
                btn.setAttribute("aria-pressed", String(btn.dataset.setLang === normalized));
            });

            document.querySelectorAll("[data-i18n-zh][data-i18n-en]").forEach((el) => {
                el.textContent = normalized === "en" ? el.dataset.i18nEn : el.dataset.i18nZh;
            });

            if (hasBilingualContent) {
                blocks.forEach((block) => {
                    block.hidden = block.dataset.lang !== normalized;
                });
            }

            const titleEl = document.querySelector(".post-header h1[data-i18n-zh]");
            if (titleEl) {
                const suffix = document.title.split(" - ").slice(1).join(" - ");
                document.title = suffix ? `${titleEl.textContent} - ${suffix}` : titleEl.textContent;
            }

            if (persist) {
                try {
                    localStorage.setItem(STORAGE_KEY, normalized);
                } catch {
                    // Ignore storage restrictions.
                }
            }

            window.dispatchEvent(new CustomEvent("blog:langchange", { detail: { lang: normalized } }));
        }

        buttons.forEach((btn) => {
            btn.addEventListener("click", () => applyLang(btn.dataset.setLang, true));
        });

        applyLang(resolveInitialLang(), false);
    }
}
