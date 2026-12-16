import gsap from "gsap";

/**
 * Open/close animations for the contact form's success modal.
 * Event-driven (not scroll-linked): matchMedia only tracks the motion
 * preference, and each call picks the animated or the instant path.
 * With reduced motion the modal appears/disappears in its final state.
 */
export const createSuccessModalAnimation = (modal) => {
  const content = modal.querySelector(".modal-content");
  const icon = modal.querySelector(".modal-icon");

  let reducedMotion = false;
  const mm = gsap.matchMedia();

  mm.add(
    {
      reducedMotion: "(prefers-reduced-motion: reduce)",
      fullMotion: "(prefers-reduced-motion: no-preference)",
    },
    (context) => {
      reducedMotion = context.conditions.reducedMotion;
    },
  );

  const open = () => {
    if (reducedMotion) {
      gsap.set(modal, { display: "flex", autoAlpha: 1 });
      gsap.set(content, { scale: 1, y: 0 });
      gsap.set(icon, { scale: 1, rotation: 0 });
      return;
    }

    gsap.set(modal, { display: "flex", autoAlpha: 0 });
    gsap.set(content, { scale: 0.8, y: 30 });
    gsap.set(icon, { scale: 0, rotation: -180 });

    gsap
      .timeline()
      .to(modal, { autoAlpha: 1, duration: 0.3, ease: "power2.out" })
      .to(
        content,
        { scale: 1, y: 0, duration: 0.5, ease: "back.out(1.7)" },
        "-=0.2",
      )
      .to(
        icon,
        { scale: 1, rotation: 0, duration: 0.6, ease: "elastic.out(1, 0.5)" },
        "-=0.3",
      );
  };

  const close = (onComplete) => {
    const finish = () => {
      gsap.set(modal, { display: "none" });
      onComplete?.();
    };

    if (reducedMotion) {
      gsap.set(modal, { autoAlpha: 0 });
      finish();
      return;
    }

    gsap
      .timeline({ onComplete: finish })
      .to(icon, { scale: 0, rotation: 180, duration: 0.3, ease: "power2.in" })
      .to(
        content,
        { scale: 0.8, y: 30, duration: 0.3, ease: "power2.in" },
        "-=0.2",
      )
      .to(modal, { autoAlpha: 0, duration: 0.2, ease: "power2.in" }, "-=0.1");
  };

  return { open, close, revert: () => mm.revert() };
};
