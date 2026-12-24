export function Orb({ size }: { size: number }) {
  return (
    <span
      aria-hidden="true"
      className="orb"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      W
    </span>
  );
}
