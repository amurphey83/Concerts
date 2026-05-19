const TM_BASE = "https://app.ticketmaster.com/discovery/v2";

export type TicketmasterEvent = {
  id: string;
  name: string;
  url: string | null;
  date: string | null;
  time: string | null;
  venue: string;
  city: string;
  state: string;
  distanceMiles: number | null;
  artists: string[];
  imageUrl: string | null;
  genre: string | null;
};

export type TicketmasterArtist = {
  id: string;
  name: string;
  url: string | null;
  imageUrl: string | null;
  genres: string[];
};

function getApiKey(): string | null {
  const key = process.env.TICKETMASTER_API_KEY;
  return key && key.length > 0 ? key : null;
}

export function ticketmasterConfigured(): boolean {
  return !!getApiKey();
}

type TmImage = { url: string; width: number; height: number };
type TmClassification = { segment?: { name: string }; genre?: { name: string } };

function pickImage(images?: TmImage[]): string | null {
  if (!images?.length) return null;
  const sorted = [...images].sort((a, b) => b.width - a.width);
  return sorted[0]?.url ?? null;
}

function parseEvent(raw: Record<string, unknown>): TicketmasterEvent | null {
  const id = raw.id as string | undefined;
  const name = raw.name as string | undefined;
  if (!id || !name) return null;

  const dates = raw.dates as { start?: { localDate?: string; localTime?: string } };
  const embedded = raw._embedded as {
    venues?: Array<{
      name?: string;
      city?: { name?: string };
      state?: { stateCode?: string };
    }>;
    attractions?: Array<{ name?: string }>;
  };
  const venue = embedded?.venues?.[0];
  const distance = raw.distance as number | undefined;
  const classifications = (raw.classifications as TmClassification[] | undefined) ?? [];
  const genre = classifications[0]?.genre?.name ?? classifications[0]?.segment?.name ?? null;

  return {
    id,
    name,
    url: (raw.url as string) ?? null,
    date: dates?.start?.localDate ?? null,
    time: dates?.start?.localTime ?? null,
    venue: venue?.name ?? "Venue TBA",
    city: venue?.city?.name ?? "",
    state: venue?.state?.stateCode ?? "",
    distanceMiles: typeof distance === "number" ? Math.round(distance * 10) / 10 : null,
    artists: (embedded?.attractions ?? []).map((a) => a.name).filter(Boolean) as string[],
    imageUrl: pickImage(raw.images as TmImage[]),
    genre,
  };
}

function parseArtist(raw: Record<string, unknown>): TicketmasterArtist | null {
  const id = raw.id as string | undefined;
  const name = raw.name as string | undefined;
  if (!id || !name) return null;

  const classifications = (raw.classifications as TmClassification[] | undefined) ?? [];
  const genres = classifications
    .map((c) => c.genre?.name)
    .filter((g): g is string => !!g);

  return {
    id,
    name,
    url: (raw.url as string) ?? null,
    imageUrl: pickImage(raw.images as TmImage[]),
    genres: [...new Set(genres)],
  };
}

export async function searchEvents(params: {
  postalCode: string;
  radiusMiles: number;
  startDate: string;
  endDate: string;
  genreId?: string;
  keyword?: string;
}): Promise<{ events: TicketmasterEvent[]; error?: string }> {
  const apiKey = getApiKey();
  if (!apiKey) {
    return {
      events: [],
      error:
        "Concert search is not configured yet. Add TICKETMASTER_API_KEY to .env.local (free at developer.ticketmaster.com).",
    };
  }

  const url = new URL(`${TM_BASE}/events.json`);
  url.searchParams.set("apikey", apiKey);
  url.searchParams.set("postalCode", params.postalCode.trim());
  url.searchParams.set("radius", String(Math.min(500, Math.max(1, params.radiusMiles))));
  url.searchParams.set("unit", "miles");
  url.searchParams.set("classificationName", "music");
  url.searchParams.set("sort", "date,asc");
  url.searchParams.set("size", "30");
  url.searchParams.set(
    "startDateTime",
    `${params.startDate}T00:00:00Z`
  );
  url.searchParams.set("endDateTime", `${params.endDate}T23:59:59Z`);
  if (params.genreId) url.searchParams.set("genreId", params.genreId);
  if (params.keyword?.trim()) url.searchParams.set("keyword", params.keyword.trim());

  const res = await fetch(url.toString(), { next: { revalidate: 300 } });
  if (!res.ok) {
    return { events: [], error: `Ticketmaster returned ${res.status}. Check your API key and try again.` };
  }

  const data = (await res.json()) as {
    _embedded?: { events?: Record<string, unknown>[] };
  };
  const events = (data._embedded?.events ?? [])
    .map(parseEvent)
    .filter((e): e is TicketmasterEvent => e !== null);

  return { events };
}

export async function searchArtists(params: {
  genreId?: string;
  keyword?: string;
}): Promise<{ artists: TicketmasterArtist[]; error?: string }> {
  const apiKey = getApiKey();
  if (!apiKey) {
    return {
      artists: [],
      error:
        "Artist search is not configured yet. Add TICKETMASTER_API_KEY to .env.local.",
    };
  }

  const url = new URL(`${TM_BASE}/attractions.json`);
  url.searchParams.set("apikey", apiKey);
  url.searchParams.set("classificationName", "music");
  url.searchParams.set("size", "25");
  url.searchParams.set("sort", "name,asc");
  if (params.genreId) url.searchParams.set("genreId", params.genreId);
  if (params.keyword?.trim()) url.searchParams.set("keyword", params.keyword.trim());

  const res = await fetch(url.toString(), { next: { revalidate: 300 } });
  if (!res.ok) {
    return { artists: [], error: `Ticketmaster returned ${res.status}.` };
  }

  const data = (await res.json()) as {
    _embedded?: { attractions?: Record<string, unknown>[] };
  };
  const artists = (data._embedded?.attractions ?? [])
    .map(parseArtist)
    .filter((a): a is TicketmasterArtist => a !== null);

  return { artists };
}
