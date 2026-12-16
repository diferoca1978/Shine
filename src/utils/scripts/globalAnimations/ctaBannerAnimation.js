import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll reveal + hover lift for CTABanner (`.cta-banner[data-animated='true']`).
 * With reduced motion the content is shown in its final state and the hover
 * lift is not attached.
 */
export const ctaBannerAnimation = () => {
  const banners = document.querySelectorAll(".cta-banner[data-animated='true']");
  const mm = gsap.matchMedia();

  mm.add(
    {
      reducedMotion: "(prefers-reduced-motion: reduce)",
      fullMotion: "(prefers-reduced-motion: no-preference)",
    },
    (context) => {
      const cleanups = [];

      banners.forEach((banner) => {
        const items = [
          banner.querySelector(".cta-title"),
          banner.querySelector(".cta-description"),
          banner.querySelector(".cta-button"),
        ].filter(Boolean);

        if (context.conditions.reducedMotion) {
          gsap.set(items, { y: 0, autoAlpha: 1 });
          return;
        }

        gsap.set(items, { y: 30, autoAlpha: 0 });

        gsap
          .timeline({
            scrollTrigger: {
              trigger: banner,
              start: "top 80%",
              end: "bottom 20%",
              toggleActions: "play none none reverse",
            },
          })
          .to(items, {
            y: 0,
            autoAlpha: 1,
            duration: 0.8,
            ease: "power2.out",
            stagger: 0.4,
          });

        const onEnter = () =>
          gsap.to(banner, { scale: 1.02, duration: 0.3, ease: "power2.out" });
        const onLeave = () =>
          gsap.to(banner, { scale: 1, duration: 0.3, ease: "power2.out" });

        banner.addEventListener("mouseenter", onEnter);
        banner.addEventListener("mouseleave", onLeave);
        cleanups.push(() => {
          banner.removeEventListener("mouseenter", onEnter);
          banner.removeEventListener("mouseleave", onLeave);
        });
      });

      return () => cleanups.forEach((cleanup) => cleanup());
    },
  );

  return () => mm.revert();
};
