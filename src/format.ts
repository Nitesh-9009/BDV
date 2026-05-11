/**
 * Format a transliteration string into 4 padas (lines).
 * If the input already has line breaks, leave it; otherwise split on
 * common boundaries (commas, semicolons, double-spaces, then word groups)
 * to produce ~4 balanced lines.
 */
export function formatTranslitFourLines(input: string): string {
  if (!input) return '';
  const trimmed = input.trim();
  if (trimmed.includes('\n')) {
    const lines = trimmed.split('\n').map((l) => l.trim()).filter(Boolean);
    // If we have 4 lines already, return as-is.
    if (lines.length === 4) return lines.join('\n');
    if (lines.length === 2) {
      // Each long line probably contains 2 padas; split each in half by words.
      return lines.flatMap(splitInHalf).join('\n');
    }
    if (lines.length === 1) return splitFour(lines[0]).join('\n');
    // Otherwise rebalance.
    return splitFour(lines.join(' ')).join('\n');
  }

  // No line breaks — try splitting on punctuation.
  const byPunct = trimmed.split(/\s*[।।|;,]\s*/).filter(Boolean);
  if (byPunct.length >= 4) return byPunct.slice(0, 4).join('\n');
  if (byPunct.length === 2) return byPunct.flatMap(splitInHalf).join('\n');

  return splitFour(trimmed).join('\n');
}

function splitFour(s: string): string[] {
  const words = s.split(/\s+/).filter(Boolean);
  if (words.length <= 4) return [s];
  const per = Math.ceil(words.length / 4);
  const out: string[] = [];
  for (let i = 0; i < words.length; i += per) out.push(words.slice(i, i + per).join(' '));
  while (out.length < 4) out.push('');
  return out.slice(0, 4);
}

function splitInHalf(s: string): string[] {
  const words = s.split(/\s+/).filter(Boolean);
  if (words.length <= 2) return [s];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}
