const views = [...document.querySelectorAll("[data-view]")];
const home = document.querySelector("#home");
const header = document.querySelector(".site-header");
const menuButton = document.querySelector("#mobile-menu-button");
const mobileMenu = document.querySelector("#mobile-menu");
const navLinks = [...header.querySelectorAll('a[href^="#"]')];
const homeTitle = document.title;

function setMenu(open) {
    mobileMenu.hidden = !open;
    mobileMenu.classList.toggle("hidden", !open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

function navigate(focus = false) {
    const hash = window.location.hash.slice(1);
    const target = document.getElementById(hash);
    const homeSection = target && target !== home && home.contains(target) ? target : null;
    const view = views.includes(target) ? target : home;

    views.forEach((page) => { page.hidden = page !== view; });
    document.body.classList.toggle("rb-home", view === home);
    header.classList.toggle("site-header--overlay", view === home);
    setMenu(false);

    const current = hash === "about" || hash === "how-it-works" ? hash : view.id;
    navLinks.forEach((link) => {
        if (link.hash === "#" + current && !link.classList.contains("site-brand") && !link.classList.contains("site-nav-cta")) {
            link.setAttribute("aria-current", homeSection ? "location" : "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });

    const heading = (homeSection || view).querySelector("h1, h2");
    document.title = view === home ? homeTitle : heading.textContent + " | Rescue Bite";
    if (focus) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
    }
    if (homeSection) {
        homeSection.scrollIntoView();
    } else {
        window.scrollTo(0, 0);
    }
}

menuButton.addEventListener("click", () => setMenu(mobileMenu.hidden));
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !mobileMenu.hidden) {
        setMenu(false);
        menuButton.focus();
    }
});

document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === window.location.hash && !event.defaultPrevented &&
        event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        navigate(true);
    }
});

window.addEventListener("hashchange", () => navigate(true));
navigate();

const filters = document.querySelector("#food-filters");
const grid = document.querySelector("#food-grid");
const cards = [...grid.children];
const results = document.querySelector("#food-results");

function filterMeals() {
    const fields = new FormData(filters);
    const query = fields.get("query").trim().toLowerCase();
    const location = fields.get("location").trim().toLowerCase();
    const category = fields.get("category");
    const maxPrice = fields.get("price");
    const discount = Number(fields.get("discount"));
    const order = fields.get("sort");
    const sorted = [...cards];

    if (order === "price") sorted.sort((a, b) => Number(a.dataset.price) - Number(b.dataset.price));
    if (order === "discount") sorted.sort((a, b) => Number(b.dataset.discount) - Number(a.dataset.discount));

    let count = 0;
    for (const card of sorted) {
        const matches = card.textContent.toLowerCase().includes(query) &&
            card.dataset.location.toLowerCase().includes(location) &&
            (!category || card.dataset.category === category) &&
            (maxPrice === "" || Number(card.dataset.price) <= Number(maxPrice)) &&
            Number(card.dataset.discount) >= discount;
        card.hidden = !matches;
        if (matches) count += 1;
    }
    grid.append(...sorted);
    results.textContent = count ? count + (count === 1 ? " sample meal" : " sample meals") : "No meals match your filters.";
}

filters.addEventListener("submit", (event) => {
    event.preventDefault();
    filterMeals();
});
filters.addEventListener("reset", () => queueMicrotask(filterMeals));
