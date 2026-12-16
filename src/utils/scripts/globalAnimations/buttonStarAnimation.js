import gsap from "gsap";

/**
 * Hover spin of the star icon inside buttons rendered with `animation`
 * (`.star-animate`). With reduced motion no hover listeners are attached and
 * the icons stay in their resting state.
 */
export const buttonStarAnimation = () => {
  const buttons = document.querySelectorAll(".star-animate");
  const mm = gsap.matchMedia();

  mm.add(
    {
      reducedMotion: "(prefers-reduced-motion: reduce)",
      fullMotion: "(prefers-reduced-motion: no-preference)",
    },
    (context) => {
      const allStars = [...buttons].flatMap((button) => [
        ...button.querySelectorAll(".star, svg, img"),
      ]);

      if (context.conditions.reducedMotion) {
        gsap.set(allStars, { rotation: 0, scale: 1, autoAlpha: 1 });
        return;
      }

      const cleanups = [];

      buttons.forEach((button) => {
        const stars = button.querySelectorAll(".star, svg, img");
        if (stars.length === 0) return;

        const onEnter = () =>
          gsap.to(stars, {
            rotation: 360,
            scale: 1.1,
            duration: 0.6,
            ease: "power2.out",
            transformOrigin: "center center",
          });
        const onLeave = () =>
          gsap.to(stars, {
            rotation: 0,
            scale: 1,
            duration: 0.3,
            ease: "power2.out",
            transformOrigin: "center center",
          });

        button.addEventListener("mouseenter", onEnter);
        button.addEventListener("mouseleave", onLeave);
        cleanups.push(() => {
          button.removeEventListener("mouseenter", onEnter);
          button.removeEventListener("mouseleave", onLeave);
        });
      });

      return () => cleanups.forEach((cleanup) => cleanup());
    },
  );

  return () => mm.revert();
};
