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

// Show one photograph at a time when JavaScript is available.
const photoSlider = document.querySelector("#photo-slider");
if (photoSlider) {
    const gallery = photoSlider.querySelector(".photography-gallery");
    const photos = [...photoSlider.querySelectorAll(".gallery-photo")];
    const controls = photoSlider.querySelector(".gallery-controls");
    const position = photoSlider.querySelector(".gallery-position");

    if (gallery && controls && position && photos.length > 1) {
        let current = 0;
        const showPhoto = (index) => {
            current = (index + photos.length) % photos.length;
            photos.forEach((photo, i) => { photo.hidden = i !== current; });
            position.textContent = `Photo ${current + 1} of ${photos.length}`;
        };

        gallery.classList.add("is-slider");
        photoSlider.setAttribute("role", "region");
        photoSlider.setAttribute("aria-roledescription", "carousel");
        photoSlider.setAttribute("aria-label", "Photography gallery");
        controls.hidden = false;
        showPhoto(0);
        controls.querySelector(".gallery-previous").addEventListener("click", () => showPhoto(current - 1));
        controls.querySelector(".gallery-next").addEventListener("click", () => showPhoto(current + 1));
        photoSlider.addEventListener("keydown", (event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            const photoHadFocus = photos[current] === document.activeElement;
            showPhoto(current + (event.key === "ArrowRight" ? 1 : -1));
            if (photoHadFocus) photos[current].focus({ preventScroll: true });
        });
    }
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
