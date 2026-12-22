export function Orb({ size, glow = false }: { size: number; glow?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={"orb" + (glow ? " orb-glow" : "")}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      W
    </span>
  );
}
