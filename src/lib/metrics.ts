import type { Profile } from "../content/profile.ts";

export function numbersIn(text: string): string[] {
  return text.match(/\d+(?:[.,]\d+)*/g) ?? [];
}

export function unbackedMetrics(p: Profile): string[] {
  const missing: string[] = [];

  for (const item of [...p.experience, ...p.projects]) {
    const backed = new Set(item.bullets.flatMap(numbersIn));

    const claims = item.metrics.map((metric) => {
      const compare = metric.compare;
      return compare
        ? `${metric.value} ${metric.label} ${compare.ours} ${compare.baseline} ${compare.baselineText}`
        : `${metric.value} ${metric.label}`;
    });
    if ("card" in item) claims.push(...item.card.map((row) => row.text));

    for (const text of claims) {
      for (const number of numbersIn(text)) {
        if (!backed.has(number)) {
          missing.push(`${item.slug}: ${number} in "${text}"`);
        }
      }
    }
  }

  return missing;
}
