export type EduArticleCategory =
  | 'semua'
  | 'dasar-inklusi'
  | 'hak-hukum'
  | 'kesehatan-mental'
  | 'sekutu-keluarga';

export interface VideoScene {
  id: string;
  chapterLabel: string;
  headline: string;
  subtitle: string;
  narration: string;
  durationSec: number;
  image: string;
  imageAlt: string;
  panFrom: [number, number];
  panTo: [number, number];
}

export interface EduVideo {
  id: string;
  title: string;
  tagline: string;
  topicLabel: string;
  durationLabel: string;
  scenes: VideoScene[];
}

export interface EduArticleSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface EduArticle {
  id: string;
  category: Exclude<EduArticleCategory, 'semua'>;
  categoryLabel: string;
  title: string;
  summary: string;
  readingTime: string;
  author: string;
  publishedDate: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  keyTakeaways: string[];
  sections: EduArticleSection[];
  suggestedChatPrompt: string;
}

export function formatVideoTime(seconds: number): string {
  const safe = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getVideoTotalDuration(
  scenes: Pick<VideoScene, 'durationSec'>[]
): number {
  return scenes.reduce(
    (sum, scene) => sum + Math.max(1, Number(scene.durationSec) || 0),
    0
  );
}

export function clampPlaybackTime(timeSec: number, totalSec: number): number {
  if (!Number.isFinite(timeSec) || timeSec <= 0) return 0;
  if (!Number.isFinite(totalSec) || totalSec <= 0) return 0;
  return Math.min(timeSec, totalSec);
}

export function getSceneAtTime<T extends Pick<VideoScene, 'durationSec'>>(
  scenes: T[],
  timeSec: number
): {
  index: number;
  scene: T;
  sceneStartSec: number;
  sceneProgress: number;
} {
  if (scenes.length === 0) {
    throw new Error('Video must contain at least one scene.');
  }

  const total = getVideoTotalDuration(scenes);
  const clamped = clampPlaybackTime(timeSec, total);

  let cursor = 0;
  for (let i = 0; i < scenes.length; i++) {
    const dur = Math.max(1, scenes[i].durationSec);
    const end = cursor + dur;
    if (clamped < end || i === scenes.length - 1) {
      const elapsed = Math.max(0, Math.min(dur, clamped - cursor));
      return {
        index: i,
        scene: scenes[i],
        sceneStartSec: cursor,
        sceneProgress: Math.min(1, elapsed / dur),
      };
    }
    cursor = end;
  }

  const lastIdx = scenes.length - 1;
  return {
    index: lastIdx,
    scene: scenes[lastIdx],
    sceneStartSec: Math.max(0, total - scenes[lastIdx].durationSec),
    sceneProgress: 1,
  };
}

export function getSceneStartTime(
  scenes: Pick<VideoScene, 'durationSec'>[],
  targetIndex: number
): number {
  const safeIndex = Math.max(0, Math.min(targetIndex, scenes.length - 1));
  let acc = 0;
  for (let i = 0; i < safeIndex; i++) {
    acc += Math.max(1, scenes[i].durationSec);
  }
  return acc;
}

export function filterEduArticles<
  T extends {
    category: Exclude<EduArticleCategory, 'semua'>;
    title: string;
    summary: string;
  },
>(articles: T[], category: EduArticleCategory, query = ''): T[] {
  const normalizedQuery = query.trim().toLowerCase();
  return articles.filter((item) => {
    const matchCategory = category === 'semua' || item.category === category;
    if (!matchCategory) return false;
    if (!normalizedQuery) return true;
    return (
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.summary.toLowerCase().includes(normalizedQuery)
    );
  });
}
