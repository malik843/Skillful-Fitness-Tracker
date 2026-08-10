import axios from 'axios';
import Constants from 'expo-constants';

const BASE_URL = 'https://edb-with-videos-and-images-by-ascendapi.p.rapidapi.com';
const API_HOST = 'edb-with-videos-and-images-by-ascendapi.p.rapidapi.com';

function getApiKey(): string {
  const apiKey = Constants.expoConfig?.extra?.exerciseDbApiKey as string;
  if (!apiKey) {
    throw new Error('EXERCISE_DB_API_KEY is not set. Check .env and app.config.js.');
  }
  return apiKey;
}

function headers() {
  return {
    'X-RapidAPI-Key': getApiKey(),
    'X-RapidAPI-Host': API_HOST,
  };
}

/**
 * Shape returned by GET /api/v1/exercises (list) and /exercises/search.
 * Deliberately narrower than the full detail shape — the list endpoint does
 * NOT include instructions, exerciseTips, overview, videoUrl, or imageUrls.
 */
export interface ExerciseDbListEntry {
  exerciseId: string;
  name: string;
  equipments: string[];
  bodyParts: string[];
  exerciseType: string;
  targetMuscles: string[];
  secondaryMuscles: string[];
  imageUrl: string;
  keywords?: string[];
}

/**
 * Shape returned by GET /api/v1/exercises/{exerciseId} only.
 */
export interface ExerciseDbDetailEntry extends ExerciseDbListEntry {
  overview: string;
  instructions: string[];
  exerciseTips: string[];
  variations: string[];
  relatedExerciseIds?: string[];
  videoUrl: string;
  imageUrls: {
    '360p': string;
    '480p': string;
    '720p': string;
    '1080p': string;
  };
}

/** Alias for backward compatibility with fixture data import */
export type ExerciseDbV2Entry = ExerciseDbDetailEntry;

interface CursorMeta {
  total: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  nextCursor: string | null;
  previousCursor: string | null;
}

interface ListResponse {
  success: boolean;
  meta: CursorMeta;
  data: ExerciseDbListEntry[];
}

interface DetailResponse {
  success: boolean;
  data: ExerciseDbDetailEntry;
}

interface ApiErrorBody {
  error: { code: string; docs: string; message: string; requestId: string };
}

/**
 * Wraps a documented AscendAPI error response into a readable Error, instead
 * of letting the raw axios error (with its generic "Request failed with
 * status code 400" message) surface to callers.
 */
function toReadableError(err: unknown): Error {
  if (axios.isAxiosError(err) && err.response?.data) {
    const body = err.response.data as ApiErrorBody;
    if (body?.error?.message) {
      return new Error(`ExerciseDB API error [${body.error.code}]: ${body.error.message}`);
    }
  }
  if (axios.isAxiosError(err)) {
    return new Error(`ExerciseDB API request failed: HTTP ${err.response?.status ?? 'unknown'}`);
  }
  return err instanceof Error ? err : new Error('Unknown ExerciseDB API error');
}

/**
 * Fetches one page of the exercise index. `limit` is capped by the API at
 * 25 — passing more does not get you more results.
 */
export async function fetchExerciseIndexPage(params: {
  limit?: number;
  after?: string;
}): Promise<{ entries: ExerciseDbListEntry[]; meta: CursorMeta }> {
  try {
    const response = await axios.get<ListResponse>(`${BASE_URL}/api/v1/exercises`, {
      params: {
        limit: Math.min(params.limit ?? 25, 25),
        ...(params.after ? { after: params.after } : {}),
      },
      headers: headers(),
    });
    return { entries: response.data.data, meta: response.data.meta };
  } catch (err) {
    throw toReadableError(err);
  }
}

/**
 * Fetches full detail for a single exercise — instructions, tips, overview,
 * video, and multi-resolution images. This is the only call that returns
 * that data; the list endpoint never does. One request per call.
 */
export async function fetchExerciseDetail(exerciseId: string): Promise<ExerciseDbDetailEntry> {
  try {
    const response = await axios.get<DetailResponse>(
      `${BASE_URL}/api/v1/exercises/${encodeURIComponent(exerciseId)}`,
      { headers: headers() }
    );
    return response.data.data;
  } catch (err) {
    throw toReadableError(err);
  }
}

export interface SearchResultItem {
  exerciseId: string;
  name: string;
  imageUrl?: string;
}

interface SearchResponse {
  success: boolean;
  data: SearchResultItem[];
}

/**
 * Calls AscendAPI v2 fuzzy search endpoint: GET /api/v1/exercises/search?search=<query>
 * Returns fuzzy matched items from ExerciseDB.
 */
export async function searchExerciseDb(query: string): Promise<SearchResultItem[]> {
  if (!query || !query.trim()) return [];
  try {
    const response = await axios.get<SearchResponse>(`${BASE_URL}/api/v1/exercises/search`, {
      params: { search: query.trim() },
      headers: headers(),
    });
    return response.data?.data ?? [];
  } catch (err) {
    console.error('searchExerciseDb error:', err);
    return [];
  }
}

