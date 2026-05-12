export type NumberInputMode = 'integer' | 'decimal';

export function parseEditableNumber(value: string, mode: NumberInputMode): number | null {
  const trimmed = value.trim();
  if (trimmed === '') return null;

  const parsed = mode === 'integer'
    ? Number.parseInt(trimmed, 10)
    : Number.parseFloat(trimmed);

  return Number.isFinite(parsed) ? parsed : null;
}

export function normalizeEditableNumber(value: string, mode: NumberInputMode): number {
  return parseEditableNumber(value, mode) ?? 0;
}

export function formatEditableNumber(value: number, mode: NumberInputMode): string {
  if (!Number.isFinite(value)) return '0';
  return mode === 'integer' ? `${Math.trunc(value)}` : `${value}`;
}
