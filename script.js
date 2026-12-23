/* Lightweight vanilla JS for smooth hero slideshow, mobile menu, and scroll reveals */
(() => {
    "use strict";

    document.documentElement.classList.add("js-enabled");

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------------------------------------------------------
       1. Sticky header background toggle
       --------------------------------------------------------- */
    const header = document.getElementById("siteHeader");
    const updateHeader = () => {
        if (!header) return;
        header.classList.toggle("is-scrolled", window.scrollY > 36);
    };
    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();

    /* ---------------------------------------------------------
       2. Responsive mobile menu
       --------------------------------------------------------- */
    const navToggle = document.getElementById("navToggle");
    const primaryNav = document.getElementById("primaryNav");

    const closeMenu = () => {
        if (!navToggle || !primaryNav) return;
        navToggle.setAttribute("aria-expanded", "false");
        primaryNav.classList.remove("is-open");
    };

    if (navToggle && primaryNav) {
        navToggle.addEventListener("click", () => {
            const isOpen = navToggle.getAttribute("aria-expanded") === "true";
            navToggle.setAttribute("aria-expanded", String(!isOpen));
            primaryNav.classList.toggle("is-open", !isOpen);
        });

        primaryNav.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("click", (event) => {
            if (!primaryNav.classList.contains("is-open")) return;
            if (!header.contains(event.target)) closeMenu();
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") closeMenu();
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 820) closeMenu();
        }, { passive: true });
    }

    /* ---------------------------------------------------------
       3. Flicker-free Hero Crossfade Slideshow
       --------------------------------------------------------- */
    const hero = document.querySelector(".hero");
    const slides = Array.from(document.querySelectorAll(".hero-slide"));
    const dots = Array.from(document.querySelectorAll(".slide-dot"));
    const prevBtn = document.getElementById("prevSlide");
    const nextBtn = document.getElementById("nextSlide");
    const SLIDE_INTERVAL = 6000;

    if (hero && slides.length > 1) {
        let current = 0;
        let timerId = null;
        let paused = false;

        const restartProgress = (dot) => {
            const bar = dot.querySelector(".slide-progress");
            if (!bar) return;
            bar.style.animation = "none";
            // Force reflow to cleanly restart the CSS progress bar
            void bar.offsetWidth;
            bar.style.animation = "";
        };

        const goToSlide = (index) => {
            const next = (index + slides.length) % slides.length;
            slides.forEach((slide, i) => {
                slide.classList.toggle("is-active", i === next);
            });
            dots.forEach((dot, i) => {
                const active = i === next;
                dot.classList.toggle("is-active", active);
                dot.setAttribute("aria-selected", String(active));
                if (active) restartProgress(dot);
            });
            current = next;
        };

        const stopAuto = () => {
            if (timerId !== null) {
                window.clearInterval(timerId);
                timerId = null;
            }
        };

        const startAuto = () => {
            stopAuto();
            if (prefersReducedMotion || paused) return;
            timerId = window.setInterval(() => {
                goToSlide(current + 1);
            }, SLIDE_INTERVAL);
        };

        dots.forEach((dot) => {
            dot.addEventListener("click", () => {
                const idx = Number(dot.dataset.slideTo);
                if (!Number.isNaN(idx)) {
                    goToSlide(idx);
                    startAuto();
                }
            });
        });

        if (prevBtn) {
            prevBtn.addEventListener("click", () => {
                goToSlide(current - 1);
                startAuto();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener("click", () => {
                goToSlide(current + 1);
                startAuto();
            });
        }

        // Pause autoplay when hovering controls/hero on pointer devices
        hero.addEventListener("pointerenter", (e) => {
            if (e.pointerType !== "mouse") return;
            paused = true;
            hero.classList.add("is-paused");
            stopAuto();
        });

        hero.addEventListener("pointerleave", (e) => {
            if (e.pointerType !== "mouse") return;
            paused = false;
            hero.classList.remove("is-paused");
            startAuto();
        });

        // Basic touch swipe support on mobile
        let touchStartX = 0;
        hero.addEventListener("touchstart", (e) => {
            if (e.touches.length === 1) touchStartX = e.touches[0].clientX;
        }, { passive: true });

        hero.addEventListener("touchend", (e) => {
            if (e.changedTouches.length !== 1) return;
            const deltaX = e.changedTouches[0].clientX - touchStartX;
            if (Math.abs(deltaX) > 48) {
                goToSlide(deltaX < 0 ? current + 1 : current - 1);
                startAuto();
            }
        }, { passive: true });

        // Pause when tab is hidden to save battery
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) {
                stopAuto();
            } else {
                startAuto();
            }
        });

        startAuto();
    }

    /* ---------------------------------------------------------
       4. Gentle scroll reveal animations
       --------------------------------------------------------- */
    const revealItems = Array.from(document.querySelectorAll(".reveal"));
    if (revealItems.length > 0) {
        if ("IntersectionObserver" in window && !prefersReducedMotion) {
            const observer = new IntersectionObserver(
                (entries, obs) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add("is-visible");
                            obs.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
            );
            revealItems.forEach((el) => observer.observe(el));
        } else {
            revealItems.forEach((el) => el.classList.add("is-visible"));
        }
    }
})();
