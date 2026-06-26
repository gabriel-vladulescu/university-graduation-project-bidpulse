declare module "canvas-confetti" {
  interface ConfettiOptions {
    particleCount?: number;
    spread?: number;
    origin?: { x?: number; y?: number };
    colors?: string[];
    startVelocity?: number;
    decay?: number;
    scalar?: number;
    ticks?: number;
    gravity?: number;
    drift?: number;
    angle?: number;
    shapes?: string[];
    zIndex?: number;
    disableForReducedMotion?: boolean;
  }
  function confetti(options?: ConfettiOptions): Promise<null>;
  export default confetti;
}
