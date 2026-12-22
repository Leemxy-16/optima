/**
 * YouTube integration primitives.
 *
 * Two jobs:
 *   1. Turn any shape of YouTube URL a student might paste into a bare video id.
 *   2. Load the IFrame Player API once per page and hand back a ready promise.
 *
 * The IFrame Player API is used rather than a plain <iframe> because it is what
 * makes a custom UI possible: playVideo/pauseVideo/setPlaybackRate/seekTo are
 * only reachable through it. It needs no API key and no OAuth — the key in
 * .env is only for Data API *search*, which is a separate concern.
 */

/* ------------------------------------------------------------------------ */
/* Minimal typings for the subset of the IFrame API Optima uses.             */
/* ------------------------------------------------------------------------ */

export interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  stopVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  mute(): void;
  unMute(): void;
  isMuted(): boolean;
  setVolume(volume: number): void;
  getVolume(): number;
  getCurrentTime(): number;
  getDuration(): number;
  getPlayerState(): number;
  setPlaybackRate(rate: number): void;
  getPlaybackRate(): number;
  getAvailablePlaybackRates(): number[];
  loadVideoById(options: { videoId: string; startSeconds?: number }): void;
  destroy(): void;
}

/** YT.PlayerState, inlined so callers do not need the global at hand. */
export const YT_STATE = {
  UNSTARTED: -1,
  ENDED: 0,
  PLAYING: 1,
  PAUSED: 2,
  BUFFERING: 3,
  CUED: 5,
} as const;

interface YTPlayerEvent {
  target: YTPlayer;
  data: number;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    options: {
      videoId?: string;
      host?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: YTPlayerEvent) => void;
        onStateChange?: (event: YTPlayerEvent) => void;
        onError?: (event: YTPlayerEvent) => void;
      };
    }
  ) => YTPlayer;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

/* ------------------------------------------------------------------------ */
/* URL / id handling                                                         */
/* ------------------------------------------------------------------------ */

const ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Accepts every form the app has to deal with — watch links, short links,
 * /embed/ links (which is what initialData.ts stores), /shorts/, /live/, or an
 * already-bare id — and returns the 11-character video id.
 *
 * Returns null rather than guessing when the input is not YouTube, so callers
 * can fall back to a plain <video> instead of rendering a broken player.
 */
export function extractYouTubeId(input?: string | null): string | null {
  if (!input) return null;
  const value = input.trim();
  if (!value) return null;

  // Already an id.
  if (ID_PATTERN.test(value)) return value;

  let url: URL;
  try {
    url = new URL(value, value.startsWith('http') ? undefined : 'https://www.youtube.com');
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, '');

  if (host === 'youtu.be') {
    const id = url.pathname.slice(1).split('/')[0];
    return ID_PATTERN.test(id) ? id : null;
  }

  if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
    const v = url.searchParams.get('v');
    if (v && ID_PATTERN.test(v)) return v;

    // /embed/ID, /shorts/ID, /live/ID, /v/ID
    const segments = url.pathname.split('/').filter(Boolean);
    const marker = segments.findIndex((s) => ['embed', 'shorts', 'live', 'v'].includes(s));
    if (marker !== -1 && segments[marker + 1]) {
      const id = segments[marker + 1];
      return ID_PATTERN.test(id) ? id : null;
    }
  }

  return null;
}

/** Start offset encoded in a link, e.g. ?t=90 or ?start=90 or ?t=1m30s. */
export function extractStartSeconds(input?: string | null): number {
  if (!input) return 0;
  let url: URL;
  try {
    url = new URL(input, input.startsWith('http') ? undefined : 'https://www.youtube.com');
  } catch {
    return 0;
  }
  const raw = url.searchParams.get('t') ?? url.searchParams.get('start');
  if (!raw) return 0;

  if (/^\d+$/.test(raw)) return parseInt(raw, 10);

  // 1h2m3s style
  const match = raw.match(/(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?/);
  if (!match) return 0;
  const [, h, m, s] = match;
  return (parseInt(h ?? '0', 10) * 3600) + (parseInt(m ?? '0', 10) * 60) + parseInt(s ?? '0', 10);
}

/**
 * Poster image for a video, without needing the Data API.
 *
 * Accepts a bare video id or any YouTube URL form extractYouTubeId handles
 * (watch, embed, shorts, youtu.be). Callers such as EduReels store full
 * videoUrl values, so passing those straight into the ytimg path produced
 * malformed URLs like i.ytimg.com/vi/https://www.youtube.com/watch?v=.../.
 * Returns an empty string when no id can be extracted, rather than a
 * guaranteed-broken thumbnail URL.
 */
export function youTubeThumbnail(
  videoIdOrUrl: string,
  quality: 'default' | 'medium' | 'high' | 'max' = 'high'
): string {
  const videoId = extractYouTubeId(videoIdOrUrl);
  if (!videoId) return '';
  const file =
    quality === 'max' ? 'maxresdefault' : quality === 'high' ? 'hqdefault' : quality === 'medium' ? 'mqdefault' : 'default';
  return `https://i.ytimg.com/vi/${videoId}/${file}.jpg`;
}

/** mm:ss, or h:mm:ss past an hour. NaN-safe for a player that is not ready. */
export function formatTimecode(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00';
  const secs = Math.floor(totalSeconds % 60);
  const mins = Math.floor((totalSeconds / 60) % 60);
  const hours = Math.floor(totalSeconds / 3600);
  const mm = hours > 0 ? String(mins).padStart(2, '0') : String(mins);
  return `${hours > 0 ? `${hours}:` : ''}${mm}:${String(secs).padStart(2, '0')}`;
}

/* ------------------------------------------------------------------------ */
/* Script loading                                                            */
/* ------------------------------------------------------------------------ */

let apiPromise: Promise<YTNamespace> | null = null;

/**
 * Loads the IFrame Player API exactly once, however many players mount.
 *
 * The API signals readiness through a single global callback, so any existing
 * handler is chained rather than overwritten — otherwise a second caller would
 * silently break the first.
 */
export function loadYouTubeApi(): Promise<YTNamespace> {
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<YTNamespace>((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('YouTube API requires a browser environment'));
      return;
    }
    if (window.YT?.Player) {
      resolve(window.YT);
      return;
    }

    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error('YouTube API loaded without a Player constructor'));
    };

    const existing = document.querySelector<HTMLScriptElement>('script[data-optima-yt-api]');
    if (existing) return; // Another caller is already loading it.

    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.dataset.optimaYtApi = 'true';
    script.onerror = () => {
      apiPromise = null; // Allow a retry after a transient network failure.
      reject(new Error('Could not load the YouTube player. Check your connection.'));
    };
    document.head.appendChild(script);
  });

  return apiPromise;
}

/** Speeds offered in the player UI, per the spec. */
export const PLAYBACK_RATES = [0.5, 1, 1.25, 1.5, 2] as const;
export type PlaybackRate = (typeof PLAYBACK_RATES)[number];
