import { cn } from "@/lib/utils";

interface Star {
  top: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
}

// Seeded PRNG (mulberry32) so the server and the client render the same
// starfield; Math.random() would cause a hydration mismatch.
function createRandom(seed: number): () => number {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateStars(count: number, seed: number): Star[] {
  const random = createRandom(seed);

  return Array.from({ length: count }, () => ({
    top: random() * 100,
    left: random() * 100,
    size: random() < 0.15 ? 2.4 : 1.2,
    delay: random() * 6,
    duration: 3 + random() * 4,
  }));
}

interface StarfieldProps {
  count?: number;
  seed?: number;
  className?: string;
}

// Decorative twinkling background. Fills its closest positioned ancestor.
export function Starfield({ count = 100, seed = 42, className }: StarfieldProps) {
  const stars = generateStars(count, seed);

  return (
    <div className={cn("absolute inset-0", className)} aria-hidden="true">
      {stars.map((s, i) => (
        <span
          key={i}
          className="ppl-star absolute rounded-full bg-white"
          style={{
            top: `${s.top}%`,
            left: `${s.left}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
