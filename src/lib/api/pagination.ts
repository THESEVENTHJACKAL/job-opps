export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

export function encodeCursor(value: string) {
  return Buffer.from(value, "utf8").toString("base64url");
}

export function decodeCursor(cursor?: string | null) {
  if (!cursor) return null;
  try {
    return Buffer.from(cursor, "base64url").toString("utf8");
  } catch {
    return null;
  }
}

export function paginate<T extends { id: string }>(
  items: T[],
  limit: number,
  cursor?: string | null,
): Page<T> {
  const decoded = decodeCursor(cursor);
  const start = decoded ? Math.max(0, items.findIndex((item) => item.id === decoded) + 1) : 0;
  const slice = items.slice(start, start + limit);
  const hasMore = start + limit < items.length;
  return {
    items: slice,
    nextCursor: hasMore && slice.length ? encodeCursor(slice[slice.length - 1].id) : null,
  };
}
