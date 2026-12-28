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
