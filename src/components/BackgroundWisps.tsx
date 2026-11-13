import '../styles/wisp.css';

/** Per-wisp placement: position, size and drift timing (slow, staggered). */
const WISPS = [
  { left: '6%', top: '38%', size: 70, duration: 90, delay: -10, opacity: 0.08 },
  { left: '82%', top: '30%', size: 46, duration: 110, delay: -50, opacity: 0.06 },
  { left: '24%', top: '68%', size: 56, duration: 100, delay: -30, opacity: 0.07 },
  { left: '68%', top: '60%', size: 90, duration: 80, delay: -65, opacity: 0.06 },
  { left: '47%', top: '18%', size: 40, duration: 70, delay: -20, opacity: 0.1 },
] as const;

/**
 * Faint white translucent ghost silhouettes drifting behind the content.
 * Decorative only: no faces, pointer-events none (via CSS), lives inside the
 * aria-hidden atmosphere layer.
 */
export function BackgroundWisps() {
  return (
    <>
      {WISPS.map((w, i) => (
        <svg
          key={i}
          className="bg-wisp"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 40 48"
          width={w.size}
          height={w.size * 1.2}
          style={{
            left: w.left,
            top: w.top,
            animationDuration: `${w.duration}s`,
            animationDelay: `${w.delay}s`,
          }}
          fill={`rgba(255, 255, 255, ${w.opacity})`}
        >
          <path d="M20 2C9 2 2 10 2 20L2 44L8 38L14 44L20 38L26 44L32 38L38 44L38 20C38 10 31 2 20 2Z" />
        </svg>
      ))}
    </>
  );
}
