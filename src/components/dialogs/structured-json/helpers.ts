export function moved<T>(items: T[], index: number, direction: -1 | 1) {
  const next = [...items];
  [next[index], next[index + direction]] = [next[index + direction], next[index]];
  return next;
}

export function duplicateName(rows: [string, unknown][]) {
  const names = rows.map(([name]) => name);
  if (names.some(name => !name.trim())) return "Every item needs a name.";
  if (new Set(names).size !== names.length) return "Names must be unique.";
  return null;
}
