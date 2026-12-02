import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampPlaybackTime,
  filterEduArticles,
  formatVideoTime,
  getSceneAtTime,
  getSceneStartTime,
  getVideoTotalDuration,
} from './eduMedia';
import { EDU_VIDEOS } from '../data/eduMediaContent';
import { GALLERY_ARTWORKS, MOSAIC_POEM_TILES } from '../data/galleryArtworks';
import { ASSETS, COMMUNITY_STORIES } from '../data/advocacyContent';

const SAMPLE_SCENES = [
  { id: 's1', durationSec: 10 },
  { id: 's2', durationSec: 12 },
  { id: 's3', durationSec: 8 },
];

test('formatVideoTime formats mm:ss accurately and clamps negative values', () => {
  assert.equal(formatVideoTime(-5), '00:00');
  assert.equal(formatVideoTime(0), '00:00');
  assert.equal(formatVideoTime(9.8), '00:09');
  assert.equal(formatVideoTime(65), '01:05');
});

test('getVideoTotalDuration and getSceneStartTime compute timeline offsets cleanly', () => {
  assert.equal(getVideoTotalDuration(SAMPLE_SCENES), 30);
  assert.equal(getSceneStartTime(SAMPLE_SCENES, 0), 0);
  assert.equal(getSceneStartTime(SAMPLE_SCENES, 1), 10);
  assert.equal(getSceneStartTime(SAMPLE_SCENES, 2), 22);
});

test('getSceneAtTime resolves active scene index and normalized progress', () => {
  const start = getSceneAtTime(SAMPLE_SCENES, 5);
  assert.equal(start.index, 0);
  assert.equal(start.scene.id, 's1');
  assert.equal(start.sceneProgress, 0.5);

  const mid = getSceneAtTime(SAMPLE_SCENES, 16);
  assert.equal(mid.index, 1);
  assert.equal(mid.scene.id, 's2');
  assert.equal(mid.sceneStartSec, 10);
  assert.equal(mid.sceneProgress, 0.5);

  const end = getSceneAtTime(SAMPLE_SCENES, 45);
  assert.equal(end.index, 2);
  assert.equal(end.sceneProgress, 1);
  assert.equal(clampPlaybackTime(45, 30), 30);
});

test('filterEduArticles filters by category and optional search query', () => {
  const articles = [
    {
      category: 'dasar-inklusi' as const,
      title: 'Mengenal Transpuan dengan Utuh',
      summary: 'Penjelasan istilah dan kehidupan sehari-hari.',
    },
    {
      category: 'hak-hukum' as const,
      title: 'Hak Konstitusional & KTP-el',
      summary: 'Perlindungan UUD 1945 dan akses Dukcapil.',
    },
    {
      category: 'kesehatan-mental' as const,
      title: 'Merawat Kesehatan Mental',
      summary: 'Latihan pernapasan dan pemulihan dari stigma.',
    },
  ];

  assert.equal(filterEduArticles(articles, 'semua').length, 3);
  assert.equal(filterEduArticles(articles, 'hak-hukum').length, 1);
  assert.equal(filterEduArticles(articles, 'semua', 'dukcapil').length, 1);
  assert.equal(filterEduArticles(articles, 'kesehatan-mental', 'ktp').length, 0);
});

test('educational video scenes use dedicated illustrations distinct from gallery, hero, and stories', () => {
  const galleryAndSiteImages = new Set<string>([
    ASSETS.heroEmbrace,
    ASSETS.mosaicHands,
    ASSETS.watercolorWash,
    MOSAIC_POEM_TILES.senja.image,
    MOSAIC_POEM_TILES.akar.image,
    ...GALLERY_ARTWORKS.map((art) => art.image),
    ...COMMUNITY_STORIES.map((story) => story.image),
  ]);

  assert.ok(EDU_VIDEOS.length >= 2);
  for (const video of EDU_VIDEOS) {
    for (const scene of video.scenes) {
      assert.equal(
        galleryAndSiteImages.has(scene.image),
        false,
        `Video scene "${scene.id}" must not reuse gallery/hero/story image: ${scene.image}`
      );
    }
  }
});
