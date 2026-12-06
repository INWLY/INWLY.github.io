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

const photoViewer = document.querySelector(".photo-viewer");

if (photoViewer && typeof photoViewer.showModal === "function") {
    const photos = Array.from(document.querySelectorAll("[data-photo]"));
    const image = photoViewer.querySelector("img");
    const caption = photoViewer.querySelector("figcaption");
    let currentPhoto = 0;

    function showPhoto(index) {
        currentPhoto = (index + photos.length) % photos.length;
        const photo = photos[currentPhoto];
        image.alt = photo.querySelector("img").alt;
        image.src = photo.href;
        caption.textContent = photo.dataset.caption;
    }

    photos.forEach((photo, index) => {
        photo.addEventListener("click", (event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            photo.focus({ preventScroll: true });
            showPhoto(index);
            photoViewer.showModal();
        });
    });

    photoViewer.querySelector("[data-photo-previous]").addEventListener("click", () => showPhoto(currentPhoto - 1));
    photoViewer.querySelector("[data-photo-next]").addEventListener("click", () => showPhoto(currentPhoto + 1));
    photoViewer.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        showPhoto(currentPhoto + (event.key === "ArrowLeft" ? -1 : 1));
    });
}
