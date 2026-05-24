export function HeroGradientMesh() {
  return (
    <div
      aria-hidden
      className="absolute inset-0 -z-10 overflow-hidden pointer-events-none"
    >
      <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-indigo-400/30 blur-3xl animate-[drift_22s_ease-in-out_infinite]" />
      <div className="absolute top-20 right-0 w-[500px] h-[500px] rounded-full bg-violet-400/25 blur-3xl animate-[drift_18s_ease-in-out_infinite_reverse]" />
      <div className="absolute bottom-0 left-1/3 w-[700px] h-[700px] rounded-full bg-blue-300/20 blur-3xl animate-[drift_26s_ease-in-out_infinite]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_0%,#fafafa_70%)]" />
    </div>
  )
}
