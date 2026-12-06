const copyStatus = document.querySelector(".copy-status");
let copyStatusTimer;

document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
        clearTimeout(copyStatusTimer);
        copyStatus.textContent = "";
        try {
            await navigator.clipboard.writeText(button.dataset.copy);
            copyStatus.textContent = button.dataset.label + " copied.";
        } catch {
            copyStatus.textContent = "Copy unavailable.";
        }
        clearTimeout(copyStatusTimer);
        copyStatusTimer = setTimeout(() => {
            copyStatus.textContent = "";
        }, 2000);
    });
});
