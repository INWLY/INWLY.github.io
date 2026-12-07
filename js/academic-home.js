const copyStatus = document.querySelector(".copy-status");
let copyStatusTimer;

document.querySelectorAll("[data-copy]").forEach((button) => {
    let iconTimer;
    button.addEventListener("click", async () => {
        clearTimeout(copyStatusTimer);
        clearTimeout(iconTimer);
        if (copyStatus) copyStatus.textContent = "";
        try {
            await navigator.clipboard.writeText(button.dataset.copy);
            button.classList.add("is-copied");
            if (copyStatus) copyStatus.textContent = button.dataset.label + " copied.";
            iconTimer = setTimeout(() => {
                button.classList.remove("is-copied");
            }, 1800);
        } catch {
            if (copyStatus) copyStatus.textContent = "Copy unavailable.";
        }
        copyStatusTimer = setTimeout(() => {
            if (copyStatus) copyStatus.textContent = "";
        }, 2000);
    });
});

const photoViewer = document.querySelector(".photo-viewer");

if (photoViewer && typeof photoViewer.showModal === "function") {
    const photos = Array.from(document.querySelectorAll("[data-photo]"));
    const figures = Array.from(document.querySelectorAll(".paper-figure"));
    const image = photoViewer.querySelector("img");
    const prevBtn = photoViewer.querySelector("[data-photo-previous]");
    const nextBtn = photoViewer.querySelector("[data-photo-next]");
    let galleryMode = true;
    let currentPhoto = 0;

    function loadImage(src, alt) {
        image.classList.add("is-swapping");
        const reveal = () => {
            image.classList.remove("is-swapping");
        };
        image.onload = reveal;
        image.onerror = reveal;
        image.alt = alt;
        image.src = src;
        if (image.complete) reveal();
    }

    function setNavVisible(visible) {
        galleryMode = visible;
        if (prevBtn) prevBtn.hidden = !visible;
        if (nextBtn) nextBtn.hidden = !visible;
    }

    function showPhoto(index) {
        currentPhoto = (index + photos.length) % photos.length;
        const photo = photos[currentPhoto];
        setNavVisible(true);
        loadImage(photo.href, photo.querySelector("img").alt);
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

    figures.forEach((figure) => {
        figure.addEventListener("click", (event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            figure.focus({ preventScroll: true });
            setNavVisible(false);
            loadImage(figure.href, figure.querySelector("img").alt);
            photoViewer.showModal();
        });
    });

    if (prevBtn) prevBtn.addEventListener("click", () => showPhoto(currentPhoto - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => showPhoto(currentPhoto + 1));

    photoViewer.addEventListener("keydown", (event) => {
        if (!galleryMode) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        showPhoto(currentPhoto + (event.key === "ArrowLeft" ? -1 : 1));
    });

    photoViewer.addEventListener("click", (event) => {
        if (event.target === photoViewer) photoViewer.close();
    });
}
