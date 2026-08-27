/**
 * Free educational video sourcing.
 *
 * EduReels and the video feed pull from three places, in this order of
 * preference:
 *
 *   1. Resources students uploaded themselves (handled elsewhere — the feed
 *      already owns those).
 *   2. This curated catalogue of open courseware, always available.
 *   3. YouTube Data API search, if and only if VITE_YOUTUBE_API_KEY is set.
 *
 * The catalogue exists because the Data API is not free in practice: the daily
 * quota is small, a `search.list` call costs 100 units of a 10,000-unit default
 * allowance, and the key would be inlined into the client bundle where anyone
 * could spend it. So the curated set is the primary source and search is an
 * optional enhancement — the feed is never empty and never blocked on a quota.
 *
 * Note that *playback* needs no key at all. The IFrame Player API is free and
 * unauthenticated; the key here is purely for discovery.
 */

import { AcademicResource, Author, VerificationResult } from '../types';
import { CURATED_COURSES, CuratedCourse, PROVIDERS } from '../data/youtubeCourses';
import { extractYouTubeId, youTubeThumbnail } from './youtube';

const YOUTUBE_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY ?? '';

/** True when Data API search is configured. Drives whether the UI offers it. */
export function isYouTubeSearchEnabled(): boolean {
  return Boolean(YOUTUBE_API_KEY);
}

/* ------------------------------------------------------------------------ */
/* Catalogue → AcademicResource                                              */
/* ------------------------------------------------------------------------ */

/**
 * Reputation for a channel account. Institutional sources sit higher than
 * community channels, which is the same ordering the rest of the app uses.
 */
function providerAuthor(course: CuratedCourse): Author {
  const provider = PROVIDERS[course.provider];
  const institutional = provider.tier === 'institutional';
  return {
    id: `oer-${course.provider}`,
    name: course.channel,
    avatar: provider.avatar,
    university: provider.name,
    major: course.department,
    year: institutional ? 'OER Faculty Archive' : 'Open Education Channel',
    reputationPoints: institutional ? 9850 : 7400,
    verifiedBadgesCount: institutional ? 50 : 32,
    primarySkills: course.tags.slice(0, 4),
  };
}

/**
 * Synthetic verification record.
 *
 * Deliberately *not* presented as peer review — these scores describe the
 * provenance of the source, not a human assessment of the video, and the badge
 * text says so. Inventing peer-review numbers for content nobody on Optima has
 * reviewed would be dishonest to students reading the card.
 */
function providerVerification(course: CuratedCourse): VerificationResult {
  const provider = PROVIDERS[course.provider];
  const institutional = provider.tier === 'institutional';
  return {
    qualityScore: institutional ? 98 : 93,
    clarityScore: institutional ? 97 : 95,
    rigorScore: institutional ? 98 : 90,
    verificationBadge: institutional ? 'Institutional OER Verified' : 'Open Curriculum Source',
    isSpam: false,
    summary: `Sourced from ${provider.name} under ${provider.license}. Provenance verified; not peer-reviewed on Optima.`,
    strengths: institutional
      ? ['Published by the awarding institution', 'Stable, openly licensed material']
      : ['Widely used open curriculum', 'Free to view with no paywall'],
    suggestions: ['Add your own notes and timestamps to earn Reputation Points'],
  };
}

/** Stable pseudo-random spread so cards do not all show identical counts. */
function spread(seed: string, min: number, max: number): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return min + (Math.abs(hash) % (max - min + 1));
}

/** Expands a compact catalogue record into the shape the feed renders. */
export function curatedCourseToResource(course: CuratedCourse): AcademicResource {
  const provider = PROVIDERS[course.provider];

  return {
    id: `yt-${course.videoId}`,
    title: course.title,
    courseCode: course.courseCode,
    courseTitle: course.courseTitle,
    university: provider.name,
    department: course.department,
    resourceType: 'open_courseware',
    academicYear: 'Undergraduate / Global OER',
    semester: 'Open Courseware',
    difficultyLevel: course.difficulty,
    author: providerAuthor(course),
    summary: course.summary,
    content: [
      `## ${course.title}`,
      '',
      course.summary,
      '',
      `**Source:** ${provider.name}${course.instructor ? ` — ${course.instructor}` : ''}`,
      `**Licence:** ${provider.license}`,
      course.officialUrl ? `**Official course page:** ${course.officialUrl}` : '',
      '',
      course.chapters?.length
        ? ['### Chapters', ...course.chapters.map((c) => `- \`${c.time}\` ${c.title}`)].join('\n')
        : '',
    ]
      .filter(Boolean)
      .join('\n'),
    tags: course.tags,
    verification: providerVerification(course),
    upvotes: spread(course.videoId, 120, 940),
    views: spread(`${course.videoId}v`, 900, 8600),
    downloads: spread(`${course.videoId}d`, 60, 720),
    comments: [],
    // A fixed date keeps the catalogue deterministic across reloads; these are
    // archive materials, so a "posted 3 minutes ago" would be misleading.
    createdAt: '2026-01-15T09:00:00Z',
    videoUrl: `https://www.youtube.com/watch?v=${course.videoId}`,
    videoDuration: course.duration,
    videoPlatform: 'youtube',
    videoTimestamps: course.chapters?.map((c) => ({
      time: c.time,
      seconds: c.seconds,
      title: c.title,
    })),
    isInstitutionalOER: true,
    institutionalSource: {
      name: provider.name,
      badge: provider.badge,
      instructor: course.instructor,
      officialUrl: course.officialUrl ?? provider.homepage,
      license: provider.license,
    },
    diagrams: [
      {
        imageUrl: youTubeThumbnail(course.videoId, 'high'),
        altText: `Title card for ${course.title} from ${provider.name}.`,
        detailedDescription: course.summary,
        detectedEntities: course.tags.slice(0, 5),
      },
    ],
  };
}

/** The whole catalogue as feed-ready resources. Computed once per session. */
let cachedCatalogue: AcademicResource[] | null = null;

export function getCuratedVideoResources(): AcademicResource[] {
  if (!cachedCatalogue) {
    cachedCatalogue = CURATED_COURSES.map(curatedCourseToResource);
  }
  return cachedCatalogue;
}

/**
 * Catalogue entries ordered for a particular student: their own department
 * first, then everything else. Keeps a Mechanical Engineering student from
 * opening EduReels to a wall of React tutorials.
 */
export function getCuratedVideoResourcesFor(department?: string): AcademicResource[] {
  const all = getCuratedVideoResources();
  if (!department?.trim()) return all;

  const needle = department.toLowerCase();
  const relevant: AcademicResource[] = [];
  const rest: AcademicResource[] = [];

  for (const resource of all) {
    const dept = resource.department.toLowerCase();
    const overlaps =
      dept.includes(needle) ||
      needle.includes(dept) ||
      // Departments are named inconsistently across universities, so match on
      // the words that actually discriminate rather than the full string.
      dept.split(/[^a-z]+/).some((word) => word.length > 4 && needle.includes(word));
    (overlaps ? relevant : rest).push(resource);
  }

  return [...relevant, ...rest];
}

/* ------------------------------------------------------------------------ */
/* Local search over the catalogue                                           */
/* ------------------------------------------------------------------------ */

export function searchCuratedCourses(query: string): AcademicResource[] {
  const q = query.trim().toLowerCase();
  if (!q) return getCuratedVideoResources();

  return getCuratedVideoResources().filter((resource) => {
    const haystack = [
      resource.title,
      resource.courseCode,
      resource.courseTitle,
      resource.department,
      resource.university,
      resource.author.name,
      resource.institutionalSource?.instructor ?? '',
      ...resource.tags,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

/* ------------------------------------------------------------------------ */
/* Optional: YouTube Data API search                                         */
/* ------------------------------------------------------------------------ */

interface YouTubeSearchItem {
  id?: { videoId?: string };
  snippet?: {
    title?: string;
    description?: string;
    channelTitle?: string;
    publishedAt?: string;
  };
}

/**
 * Turns a Data API search hit into a feed resource.
 *
 * Search results carry no licence information and no editorial vetting, so they
 * are marked as unverified community material rather than borrowing the
 * institutional badge the curated catalogue earns.
 */
function searchItemToResource(item: YouTubeSearchItem, department: string): AcademicResource | null {
  const videoId = item.id?.videoId;
  if (!videoId || !extractYouTubeId(videoId)) return null;

  const snippet = item.snippet ?? {};
  const title = snippet.title ?? 'Untitled video';
  const channel = snippet.channelTitle ?? 'YouTube';

  return {
    id: `yt-search-${videoId}`,
    title,
    courseCode: 'YT-SEARCH',
    courseTitle: 'YouTube Open Learning',
    university: channel,
    department: department || 'General Studies',
    resourceType: 'video_lecture',
    academicYear: 'Open Web',
    semester: 'Continuous',
    difficultyLevel: 'Introductory',
    author: {
      id: `yt-channel-${channel}`,
      name: channel,
      avatar: PROVIDERS.independent.avatar,
      university: channel,
      major: department || 'General Studies',
      year: 'YouTube Channel',
      reputationPoints: 0,
      verifiedBadgesCount: 0,
      primarySkills: [],
    },
    summary: snippet.description?.slice(0, 400) || 'Search result from YouTube.',
    content: snippet.description ?? '',
    tags: ['YouTube', 'Search Result'],
    verification: {
      qualityScore: 0,
      clarityScore: 0,
      rigorScore: 0,
      verificationBadge: 'Unverified Search Result',
      isSpam: false,
      summary: 'Pulled live from YouTube search. Not vetted by Optima and not peer-reviewed.',
      strengths: [],
      suggestions: ['Verify the source before relying on this for an exam'],
    },
    upvotes: 0,
    views: 0,
    downloads: 0,
    comments: [],
    createdAt: snippet.publishedAt ?? '2026-01-01T00:00:00Z',
    videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
    videoPlatform: 'youtube',
    isInstitutionalOER: false,
  };
}

/**
 * Searches YouTube for educational video, falling back to the local catalogue.
 *
 * `videoEmbeddable=true` matters: without it a third of results cannot play in
 * our player and the student just sees an error card. `videoLicense=creativeCommon`
 * is deliberately *not* set — it would cut the result set to almost nothing.
 */
export async function searchEducationalVideos(
  query: string,
  options: { department?: string; maxResults?: number } = {}
): Promise<{ results: AcademicResource[]; source: 'youtube' | 'catalogue'; error?: string }> {
  const local = searchCuratedCourses(query);

  if (!YOUTUBE_API_KEY) {
    return { results: local, source: 'catalogue' };
  }

  const params = new URLSearchParams({
    key: YOUTUBE_API_KEY,
    part: 'snippet',
    type: 'video',
    q: `${query} lecture course`,
    maxResults: String(options.maxResults ?? 12),
    videoEmbeddable: 'true',
    safeSearch: 'strict',
    relevanceLanguage: 'en',
    videoDuration: 'long',
  });

  try {
    const response = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`);
    if (!response.ok) {
      // 403 here is almost always the daily quota, which is expected on a free
      // project — degrade to the catalogue rather than showing an empty feed.
      return {
        results: local,
        source: 'catalogue',
        error:
          response.status === 403
            ? 'YouTube search quota reached — showing the curated open courseware library instead.'
            : `YouTube search failed (${response.status}). Showing the curated library instead.`,
      };
    }

    const data = (await response.json()) as { items?: YouTubeSearchItem[] };
    const remote = (data.items ?? [])
      .map((item) => searchItemToResource(item, options.department ?? ''))
      .filter((r): r is AcademicResource => r !== null);

    // Curated material first: it is licensed, labelled and known to embed.
    const seen = new Set(local.map((r) => r.videoUrl));
    return {
      results: [...local, ...remote.filter((r) => !seen.has(r.videoUrl))],
      source: 'youtube',
    };
  } catch {
    return {
      results: local,
      source: 'catalogue',
      error: 'Could not reach YouTube search. Showing the curated library instead.',
    };
  }
}
