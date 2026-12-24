export function extractYoutubeId(text: string): string | null {
  const m = text.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return m ? m[1] : null;
}

export function isYoutubeShort(text: string): boolean {
  return /youtube\.com\/shorts\//.test(text);
}