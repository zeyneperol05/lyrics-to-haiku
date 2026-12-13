export interface Poem {
  haiku_english: string;
  haiku_original: string | null;
  emotions: Record<string, number>;
}

export function parsePoem(data: unknown): Poem {
  if (!data || typeof data !== 'object') throw new Error('Invalid poem');
  const { haiku_english: english, haiku_original: original, emotions } = data as Partial<Poem>;
  if (typeof english !== 'string' || !english.trim() ||
      (original != null && typeof original !== 'string') ||
      !emotions || typeof emotions !== 'object' || Array.isArray(emotions) ||
      !Object.keys(emotions).length ||
      !Object.values(emotions).every(x => Number.isFinite(x) && x >= 0 && x <= 1)) {
    throw new Error('Invalid poem');
  }
  return {
    haiku_english: english.trim(),
    haiku_original: original?.trim() && original.trim() !== english.trim() ? original.trim() : null,
    emotions
  };
}

export function strongest(emotions: Poem['emotions']) {
  return Object.entries(emotions).sort((a,b) => b[1] - a[1]).slice(0, 5);
}
