/** Ticketmaster genre IDs for music (Discovery API). */
export const MUSIC_GENRES = [
  { id: "", label: "All genres" },
  { id: "KnvZfZ7vAeA", label: "Rock" },
  { id: "KnvZfZ7vAev", label: "Pop" },
  { id: "KnvZfZ7vAvv", label: "Alternative" },
  { id: "KnvZfZ7vAvd", label: "Electronic" },
  { id: "KnvZfZ7vAee", label: "R&B" },
  { id: "KnvZfZ7vAe6", label: "Country" },
  { id: "KnvZfZ7vAeJ", label: "Jazz" },
  { id: "KnvZfZ7vAvl", label: "Hip-Hop / Rap" },
  { id: "KnvZfZ7vAeF", label: "Classical" },
  { id: "KnvZfZ7vAe7", label: "Metal" },
  { id: "KnvZfZ7vAe4", label: "Folk" },
  { id: "KnvZfZ7vAe8", label: "Latin" },
] as const;

export function genreLabelById(id: string): string | undefined {
  return MUSIC_GENRES.find((g) => g.id === id)?.label;
}
