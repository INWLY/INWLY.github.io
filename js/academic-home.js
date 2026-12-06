document.querySelectorAll("[data-copy]").forEach((button) => {
    if (!navigator.clipboard || !window.isSecureContext) return;

    const status = document.querySelector(".copy-status");
    button.hidden = false;
    button.addEventListener("click", async () => {
        status.textContent = "";
        try {
            await navigator.clipboard.writeText(button.dataset.copy);
            status.textContent = button.dataset.label + " copied.";
        } catch {
            status.textContent = "Copy unavailable.";
        }
    });
});
