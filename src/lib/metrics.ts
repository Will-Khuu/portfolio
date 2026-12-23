import type { Profile } from "../content/profile.ts";

export function numbersIn(text: string): string[] {
  return text.match(/\d+(?:[.,]\d+)*/g) ?? [];
}

export function unbackedMetrics(p: Profile): string[] {
  const missing: string[] = [];

  for (const item of [...p.experience, ...p.projects]) {
    const backed = new Set(item.bullets.flatMap(numbersIn));

    for (const metric of item.metrics) {
      const text = `${metric.value} ${metric.label}`;
      for (const number of numbersIn(text)) {
        if (!backed.has(number)) {
          missing.push(`${item.slug}: ${number} in "${text}"`);
        }
      }
    }
  }

  return missing;
}
