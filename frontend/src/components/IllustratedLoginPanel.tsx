import { Starfield } from "@/components/brand/Starfield";

// The panel is a space scene, so it always uses the dark theme (the "dark"
// class scopes the dark tokens to it), whatever theme the page is in.

export function IllustratedLoginPanel() {
  return (
    <div className="dark relative hidden lg:flex lg:w-[46%] overflow-hidden bg-background text-foreground border-r border-border">
      <Starfield />

      {/* ambient glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_45%,rgba(76,201,240,0.16),transparent_55%)]" />

      {/* orbit signature illustration */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-105 h-105"
        aria-hidden="true"
      >
        <div className="ppl-orbit-spin-slow absolute inset-0 rounded-full border border-dashed border-orbit/25" />
        <div className="absolute inset-9 rounded-full border border-orbit/15" />

        {/* planet */}
        <div className="ppl-drift absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full bg-card border border-orbit/40 shadow-[0_0_60px_-8px_rgba(76,201,240,0.5)] flex items-center justify-center overflow-visible">
          <div className="absolute w-full h-full rounded-full overflow-hidden">
            <span className="absolute top-6 left-8 w-3 h-3 rounded-full bg-orbit/30" />
            <span className="absolute top-16 left-5 w-2 h-2 rounded-full bg-orbit/25" />
            <span className="absolute top-20 left-20 w-4 h-4 rounded-full bg-orbit/20" />
            <span className="absolute top-8 left-20 w-2 h-2 rounded-full bg-flare/40" />
          </div>
          <div className="w-14 h-14 rounded-full border border-orbit/50" />
          {/* thin ring crossing the planet */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-16 border border-orbit/50 rounded-[100%] -rotate-12" />
        </div>

        {/* orbiting satellite */}
        <div className="ppl-orbit-spin absolute inset-0">
          <div className="ppl-satellite-counter absolute top-0 left-1/2 -translate-x-1/2">
            <div className="w-3 h-3 rounded-full bg-flare shadow-[0_0_12px_2px_rgba(255,107,74,0.7)]" />
          </div>
        </div>
      </div>

      {/* copy */}
      <div className="relative z-10 flex flex-col justify-end p-12 pb-16">
        <p className="font-mono text-[11px] tracking-[0.25em] text-orbit/70 uppercase mb-4">
          Orbital delivery network
        </p>
        <p className="font-heading text-4xl font-bold text-foreground leading-tight mb-3">
          Fuel up
          <br />
          before launch.
        </p>
        <p className="text-muted-foreground text-sm max-w-sm leading-relaxed">
          Sign in to track your order, save your favorite toppings, and get hot
          pizza delivered from the nearest station.
        </p>
      </div>
    </div>
  );
}
