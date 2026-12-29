// Progressive enhancement for navigation and scroll reveals.
const nav = document.querySelector(".nav");
const toggle = document.querySelector(".nav-toggle");
const links = document.querySelector(".nav-links");

if (nav && toggle && links) {
    nav.classList.add("js-nav");
    const closeMenu = () => {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
    };
    toggle.addEventListener("click", () => {
        const open = links.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", (event) => {
        if (event.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && links.classList.contains("open")) {
            closeMenu();
            toggle.focus();
        }
    });
    window.matchMedia("(min-width: 801px)").addEventListener("change", closeMenu);
}

// Open gallery photographs in an accessible, keyboard-navigable dialog.
const lightbox = document.querySelector(".gallery-lightbox");
const galleryPhotos = [...document.querySelectorAll(".photography-gallery .gallery-photo")];

if (lightbox && typeof lightbox.showModal === "function" && galleryPhotos.length) {
    const image = lightbox.querySelector(".lightbox-image");
    const position = lightbox.querySelector(".lightbox-position");
    const message = lightbox.querySelector(".lightbox-message");
    const closeButton = lightbox.querySelector(".lightbox-close");
    const previous = lightbox.querySelector(".lightbox-previous");
    const next = lightbox.querySelector(".lightbox-next");
    let current = 0;
    let opener = null;
    let request = 0;

    const showPhoto = (index) => {
        current = (index + galleryPhotos.length) % galleryPhotos.length;
        const link = galleryPhotos[current];
        const preview = link.querySelector("img");
        const thisRequest = ++request;
        image.alt = preview.alt;
        image.src = preview.currentSrc || preview.src;
        position.textContent = `Photo ${current + 1} of ${galleryPhotos.length}`;
        message.textContent = "Loading full resolution…";

        // Keep the preview visible while the original loads.
        const original = new Image();
        original.onload = () => {
            if (thisRequest !== request || !lightbox.open) return;
            image.src = original.src;
            message.textContent = "";
        };
        original.onerror = () => {
            if (thisRequest === request) message.textContent = "Full-resolution photo could not be loaded.";
        };
        original.src = link.href;
    };

    galleryPhotos.forEach((link, index) => {
        link.setAttribute("aria-haspopup", "dialog");
        link.addEventListener("click", (event) => {
            if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            opener = link;
            lightbox.showModal();
            document.body.classList.add("lightbox-open");
            showPhoto(index);
            closeButton.focus();
        });
    });

    closeButton.addEventListener("click", () => lightbox.close());
    previous.addEventListener("click", () => showPhoto(current - 1));
    next.addEventListener("click", () => showPhoto(current + 1));
    lightbox.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            showPhoto(current + (event.key === "ArrowRight" ? 1 : -1));
        }
    });
    lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) lightbox.close();
    });
    lightbox.addEventListener("close", () => {
        request++;
        image.removeAttribute("src");
        image.alt = "";
        message.textContent = "";
        document.body.classList.remove("lightbox-open");
        if (opener) opener.focus({ preventScroll: true });
    });
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.remove("pending");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0, rootMargin: "0px 0px 32px 0px" });

    document.querySelectorAll(".reveal, .section-heading").forEach((element) => {
        element.classList.add("reveal", "pending");
        observer.observe(element);
    });
    reducedMotion.addEventListener("change", (event) => {
        if (event.matches) {
            document.querySelectorAll(".reveal.pending").forEach((element) => {
                element.classList.remove("pending");
                observer.unobserve(element);
            });
        }
    });
}
