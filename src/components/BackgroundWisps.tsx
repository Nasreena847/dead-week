import '../styles/wisp.css';

/** Per-wisp placement: position, size and drift timing (slow, staggered). */
const WISPS = [
  { left: '8%', top: '40%', size: 34, duration: 90, delay: -10, opacity: 0.35 },
  { left: '84%', top: '28%', size: 26, duration: 110, delay: -50, opacity: 0.3 },
  { left: '30%', top: '70%', size: 30, duration: 100, delay: -30, opacity: 0.28 },
  { left: '66%', top: '58%', size: 38, duration: 80, delay: -65, opacity: 0.32 },
] as const;

/**
 * A few faint, softly glowing white wisps (small flame-like curls, not ghost
 * silhouettes) drifting behind the content. Decorative only: pointer-events
 * none via CSS, inside the aria-hidden atmosphere layer. The glow comes from
 * a CSS drop-shadow on .bg-wisp.
 */
export function BackgroundWisps() {
  return (
    <>
      {WISPS.map((w, i) => (
        <svg
          key={i}
          className="bg-wisp"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 40"
          width={w.size}
          height={w.size * 1.6}
          style={{
            left: w.left,
            top: w.top,
            animationDuration: `${w.duration}s`,
            animationDelay: `${w.delay}s`,
          }}
          fill={`rgba(255, 255, 255, ${w.opacity})`}
        >
          <path d="M12 1C14 10 22 16 22 27C22 34 17 39 12 39C7 39 2 34 2 27C2 20 8 18 9 12C10 8 11 5 12 1Z" />
        </svg>
      ))}
    </>
  );
}
