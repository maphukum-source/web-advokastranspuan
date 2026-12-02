import { useEffect, useMemo, useRef, useState } from 'react';
import {
  clampPlaybackTime,
  formatVideoTime,
  getSceneAtTime,
  getSceneStartTime,
  getVideoTotalDuration,
  type EduVideo,
} from '../utils/eduMedia';

interface EducationalVideoPlayerProps {
  video: EduVideo;
}

interface MelancholicScoreHandle {
  ctx: AudioContext;
  setDucking: (ducked: boolean) => void;
  stop: () => void;
}

/**
 * Generates a poignant, slow minor-key felt-piano & warm cello-pad background score
 * (Am9 -> Fmaj7 -> Dm9 -> Esus4/E7 at ~56 BPM) with delicate echo and gentle rain whisper.
 */
function createMelancholicPianoScore(): MelancholicScoreHandle | null {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 1.8);

    const duckGain = ctx.createGain();
    duckGain.gain.setValueAtTime(1.0, ctx.currentTime);

    masterGain.connect(duckGain);
    duckGain.connect(ctx.destination);

    // Warm low-pass bus + gentle echo delay for intimate felt-piano atmosphere
    const musicBus = ctx.createGain();
    musicBus.gain.value = 1.0;

    const warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.value = 1150;
    warmthFilter.Q.value = 0.6;

    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.42;
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.28;
    const delayWet = ctx.createGain();
    delayWet.gain.value = 0.32;

    musicBus.connect(warmthFilter);
    warmthFilter.connect(masterGain);
    warmthFilter.connect(delay);
    delay.connect(delayFeedback);
    delayFeedback.connect(delay);
    delay.connect(delayWet);
    delayWet.connect(masterGain);

    // Soft filtered distant rain whisper
    let rainSource: AudioBufferSourceNode | null = null;
    try {
      const sampleRate = ctx.sampleRate;
      const noiseLen = Math.floor(sampleRate * 1.2);
      const noiseBuf = ctx.createBuffer(1, noiseLen, sampleRate);
      const data = noiseBuf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < noiseLen; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.03 * white) / 1.03;
        lastOut = data[i];
      }
      const rain = ctx.createBufferSource();
      rain.buffer = noiseBuf;
      rain.loop = true;

      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.value = 640;
      rainFilter.Q.value = 0.7;

      const rainGain = ctx.createGain();
      rainGain.gain.value = 0.032;

      rain.connect(rainFilter);
      rainFilter.connect(rainGain);
      rainGain.connect(masterGain);
      rain.start();
      rainSource = rain;
    } catch {
      // Optional rain texture skipped gracefully
    }

    // Play a tender, softly struck felt-piano note
    const playFeltNote = (
      freq: number,
      startTime: number,
      duration: number,
      velocity: number
    ) => {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 2, startTime);

      const noteFilter = ctx.createBiquadFilter();
      noteFilter.type = 'lowpass';
      noteFilter.frequency.setValueAtTime(Math.min(1800, freq * 3.2), startTime);
      noteFilter.frequency.exponentialRampToValueAtTime(
        Math.max(320, freq * 1.15),
        startTime + duration
      );

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(velocity, startTime + 0.035);
      env.gain.exponentialRampToValueAtTime(
        velocity * 0.35,
        startTime + duration * 0.45
      );
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      const osc2Gain = ctx.createGain();
      osc2Gain.gain.value = 0.14;

      osc1.connect(noteFilter);
      osc2.connect(osc2Gain);
      osc2Gain.connect(noteFilter);
      noteFilter.connect(env);
      env.connect(musicBus);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration + 0.08);
      osc2.stop(startTime + duration + 0.08);
    };

    // Play a slow breathing warm cello/string chord pad
    const playStringSwell = (
      freqs: number[],
      startTime: number,
      duration: number,
      gainLevel: number
    ) => {
      const padFilter = ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.value = 460;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(gainLevel, startTime + duration * 0.38);
      env.gain.linearRampToValueAtTime(gainLevel * 0.78, startTime + duration * 0.72);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      padFilter.connect(env);
      env.connect(masterGain);

      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f, startTime);
        osc.detune.setValueAtTime(idx % 2 === 0 ? -4 : 4, startTime);
        osc.connect(padFilter);
        osc.start(startTime);
        osc.stop(startTime + duration + 0.1);
      });
    };

    // 4 emotional 4-beat bars in A minor (~4.2s per bar, ~16.8s seamless cycle)
    const BEAT = 1.06;
    const BARS: {
      pad: number[];
      arpeggio: [number, number][]; // [beatOffset, freq]
      melody: [number, number, number][]; // [beatOffset, freq, durBeats]
    }[] = [
      {
        // Bar 1: Am9 (quiet dusk sadness)
        pad: [110.0, 164.81, 246.94],
        arpeggio: [
          [0, 220.0],
          [1, 261.63],
          [2, 329.63],
          [3, 246.94],
        ],
        melody: [
          [0.5, 659.25, 2.4], // E5
          [2.5, 523.25, 1.8], // C5
        ],
      },
      {
        // Bar 2: Fmaj7 (tender longing)
        pad: [87.31, 130.81, 220.0],
        arpeggio: [
          [0, 174.61],
          [1, 220.0],
          [2, 261.63],
          [3, 329.63],
        ],
        melody: [
          [0.0, 493.88, 2.2], // B4
          [2.0, 440.0, 2.4], // A4
        ],
      },
      {
        // Bar 3: Dm9 (reflective ache)
        pad: [146.83, 174.61, 220.0],
        arpeggio: [
          [0, 146.83],
          [1, 220.0],
          [2, 293.66],
          [3, 329.63],
        ],
        melody: [
          [0.5, 587.33, 2.0], // D5
          [2.5, 659.25, 1.5], // E5
          [3.5, 523.25, 1.6], // C5
        ],
      },
      {
        // Bar 4: Esus4 -> E7 (soft sigh resolving back to Am)
        pad: [82.41, 164.81, 220.0],
        arpeggio: [
          [0, 164.81],
          [1, 220.0],
          [2, 207.65], // G#3
          [3, 246.94],
        ],
        melody: [
          [0.0, 493.88, 2.4], // B4
          [2.5, 415.3, 2.2], // G#4
        ],
      },
    ];

    let barIndex = 0;
    let nextBarTime = ctx.currentTime + 0.08;
    let stopped = false;

    const scheduleBar = () => {
      if (stopped) return;
      const bar = BARS[barIndex % BARS.length];
      const barStart = nextBarTime;
      const barDur = BEAT * 4;

      playStringSwell(bar.pad, barStart, barDur + 0.45, 0.14);

      bar.arpeggio.forEach(([offset, freq]) => {
        playFeltNote(freq, barStart + offset * BEAT, BEAT * 2.5, 0.11);
      });

      bar.melody.forEach(([offset, freq, durBeats]) => {
        playFeltNote(freq, barStart + offset * BEAT, BEAT * durBeats, 0.17);
      });

      barIndex += 1;
      nextBarTime += barDur;
    };

    // Schedule first two bars immediately, then top up calmly via interval
    scheduleBar();
    scheduleBar();
    const timerId = window.setInterval(() => {
      if (stopped || ctx.state !== 'running') return;
      let guard = 0;
      while (nextBarTime < ctx.currentTime + BEAT * 5 && guard < 2) {
        scheduleBar();
        guard += 1;
      }
    }, 1000);

    return {
      ctx,
      setDucking: (ducked: boolean) => {
        try {
          const now = ctx.currentTime;
          duckGain.gain.cancelScheduledValues(now);
          duckGain.gain.setValueAtTime(duckGain.gain.value, now);
          duckGain.gain.linearRampToValueAtTime(ducked ? 0.56 : 1.0, now + 0.4);
        } catch {
          // Ignore gain automation errors on closed context
        }
      },
      stop: () => {
        if (stopped) return;
        stopped = true;
        window.clearInterval(timerId);
        try {
          const now = ctx.currentTime;
          masterGain.gain.cancelScheduledValues(now);
          masterGain.gain.setValueAtTime(masterGain.gain.value, now);
          masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
          window.setTimeout(() => {
            try {
              rainSource?.stop();
            } catch {
              // Ignore stop errors
            }
            void ctx.close().catch(() => {});
          }, 380);
        } catch {
          void ctx.close().catch(() => {});
        }
      },
    };
  } catch {
    return null;
  }
}

const RAIN_SCENE_IDS = new Set(['bully-1', 'bully-2', 'bully-3', 'bully-4']);

export function EducationalVideoPlayer({ video }: EducationalVideoPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<Record<string, HTMLImageElement>>({});
  const audioRef = useRef<MelancholicScoreHandle | null>(null);
  const spokenSceneRef = useRef<string | null>(null);
  const timeRef = useRef<number>(0);

  const totalDuration = useMemo(
    () => getVideoTotalDuration(video.scenes),
    [video.scenes]
  );

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [narrationEnabled, setNarrationEnabled] = useState(true);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [showTranscript, setShowTranscript] = useState(false);
  const [imagesTick, setImagesTick] = useState(0);

  const activeInfo = useMemo(
    () => getSceneAtTime(video.scenes, currentTime),
    [video.scenes, currentTime]
  );

  // Reset player cleanly when switching videos
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    timeRef.current = 0;
    spokenSceneRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.stop();
      audioRef.current = null;
    }
  }, [video.id]);

  // Preload all scene illustrations into memory for smooth canvas crossfades
  useEffect(() => {
    let alive = true;
    video.scenes.forEach((scene) => {
      if (imagesRef.current[scene.image]) return;
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.onload = () => {
        if (!alive) return;
        imagesRef.current[scene.image] = img;
        setImagesTick((n) => n + 1);
      };
      img.src = scene.image;
    });
    return () => {
      alive = false;
    };
  }, [video.scenes]);

  // Manage melancholic piano & strings background score while playing & musicEnabled
  useEffect(() => {
    if (isPlaying && musicEnabled) {
      if (!audioRef.current) {
        audioRef.current = createMelancholicPianoScore();
      }
    } else if (audioRef.current) {
      audioRef.current.stop();
      audioRef.current = null;
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.stop();
        audioRef.current = null;
      }
    };
  }, [isPlaying, musicEnabled]);

  // Soft, unhurried Indonesian voiceover per scene via Web Speech API with music ducking
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (!isPlaying || !narrationEnabled) {
      window.speechSynthesis.cancel();
      audioRef.current?.setDucking(false);
      spokenSceneRef.current = null;
      return;
    }

    const sceneKey = `${video.id}:${activeInfo.scene.id}`;
    if (spokenSceneRef.current === sceneKey) return;
    spokenSceneRef.current = sceneKey;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(activeInfo.scene.narration);
      utterance.lang = 'id-ID';
      utterance.rate = 0.86;
      utterance.pitch = 0.96;
      utterance.volume = 0.92;

      const voices = window.speechSynthesis.getVoices();
      const idVoice =
        voices.find(
          (v) =>
            v.lang.toLowerCase().startsWith('id') &&
            /female|gadis|damayanti|google/i.test(v.name)
        ) ?? voices.find((v) => v.lang.toLowerCase().startsWith('id'));
      if (idVoice) utterance.voice = idVoice;

      utterance.onstart = () => audioRef.current?.setDucking(true);
      utterance.onend = () => audioRef.current?.setDucking(false);
      utterance.onerror = () => audioRef.current?.setDucking(false);

      window.speechSynthesis.speak(utterance);
    } catch {
      audioRef.current?.setDucking(false);
    }
  }, [isPlaying, narrationEnabled, video.id, activeInfo.scene]);

  // Cancel any speech & stop music on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (audioRef.current) {
        audioRef.current.stop();
        audioRef.current = null;
      }
    };
  }, []);

  // Render a single documentary frame at an arbitrary timestamp onto the 16:9 canvas
  const drawFrameAt = useRef<(t: number) => void>(() => {});
  drawFrameAt.current = (t: number) => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const W = 960;
    const H = 540;
    if (cv.width !== W || cv.height !== H) {
      cv.width = W;
      cv.height = H;
    }

    const { scene, index, sceneProgress } = getSceneAtTime(video.scenes, t);

    // Background fallback gradient
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#1d1628');
    bgGrad.addColorStop(1, '#36234a');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const drawSceneImage = (
      sceneObj: typeof scene,
      progress: number,
      alpha: number
    ) => {
      const img = imagesRef.current[sceneObj.image];
      if (!img || !img.complete || img.naturalWidth === 0) return;

      ctx.save();
      ctx.globalAlpha = alpha;
      // Gentle Ken Burns zoom 1.03 -> 1.11 on full-bleed artwork
      const scale = 1.03 + progress * 0.08;
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const canvasAspect = W / H;
      let drawW = W * scale;
      let drawH = H * scale;
      if (imgAspect > canvasAspect) {
        drawH = H * scale;
        drawW = drawH * imgAspect;
      } else {
        drawW = W * scale;
        drawH = drawW / imgAspect;
      }

      const panX =
        sceneObj.panFrom[0] +
        (sceneObj.panTo[0] - sceneObj.panFrom[0]) * progress;
      const panY =
        sceneObj.panFrom[1] +
        (sceneObj.panTo[1] - sceneObj.panFrom[1]) * progress;

      const offsetX = -(drawW - W) * panX;
      const offsetY = -(drawH - H) * panY;
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
      ctx.restore();
    };

    const fadeWindow = 0.09;
    if (index > 0 && sceneProgress < fadeWindow) {
      const prevScene = video.scenes[index - 1];
      drawSceneImage(prevScene, 1, 1);
      drawSceneImage(scene, sceneProgress, sceneProgress / fadeWindow);
    } else {
      drawSceneImage(scene, sceneProgress, 1);
    }

    // Subtle atmospheric motion: gentle diagonal rain on rainy scenes, soft warm motes on serene scenes
    if (RAIN_SCENE_IDS.has(scene.id)) {
      ctx.save();
      ctx.strokeStyle = 'rgba(222, 228, 248, 0.24)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let i = 0; i < 36; i++) {
        const rx = ((i * 73 + t * 52 + (i % 5) * 19) % (W + 80)) - 40;
        const ry = ((i * 47 + t * 230 + (i % 3) * 40) % (H + 60)) - 30;
        const len = 14 + (i % 3) * 6;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + len);
      }
      ctx.stroke();
      ctx.restore();
    } else {
      for (let i = 0; i < 12; i++) {
        const phase = i * 1.37 + t * 0.45;
        const mx = ((i * 89 + t * (10 + (i % 4) * 4)) % (W + 40)) - 20;
        const my =
          ((H - ((i * 53 + t * (14 + (i % 3) * 5)) % (H + 20))) + H) % H;
        const r = 1.6 + (i % 3) * 1.1;
        const alpha = 0.22 + 0.22 * Math.sin(phase);
        ctx.fillStyle = `rgba(244, 224, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(mx, my, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const topVignette = ctx.createLinearGradient(0, 0, 0, 165);
    topVignette.addColorStop(0, 'rgba(16, 10, 24, 0.78)');
    topVignette.addColorStop(0.6, 'rgba(16, 10, 24, 0.34)');
    topVignette.addColorStop(1, 'rgba(16, 10, 24, 0)');
    ctx.fillStyle = topVignette;
    ctx.fillRect(0, 0, W, 165);

    const bottomScrim = ctx.createLinearGradient(0, H - 210, 0, H);
    bottomScrim.addColorStop(0, 'rgba(18, 12, 26, 0)');
    bottomScrim.addColorStop(0.55, 'rgba(18, 12, 26, 0.62)');
    bottomScrim.addColorStop(1, 'rgba(18, 12, 26, 0.88)');
    ctx.fillStyle = bottomScrim;
    ctx.fillRect(0, H - 210, W, 210);

    const titleAlpha =
      sceneProgress > 0.94 ? Math.max(0.45, (1 - sceneProgress) / 0.06) : 1;
    ctx.save();
    ctx.globalAlpha = titleAlpha;
    ctx.shadowColor = 'rgba(12, 6, 20, 0.85)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#ebd0ff';
    ctx.font = '700 14px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(scene.chapterLabel.toUpperCase(), 32, 42);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(scene.headline, 32, 76);
    ctx.restore();
  };

  // Playback timer loop: draws canvas smoothly while throttling React UI updates to ~5Hz
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTs = performance.now();
    let lastUiSync = lastTs;
    let lastSceneIdx = getSceneAtTime(video.scenes, timeRef.current).index;

    const step = (now: number) => {
      const dt = Math.min(0.12, (now - lastTs) / 1000);
      lastTs = now;
      const next = timeRef.current + dt;
      if (next >= totalDuration) {
        timeRef.current = totalDuration;
        drawFrameAt.current(totalDuration);
        setCurrentTime(totalDuration);
        setIsPlaying(false);
        return;
      }
      timeRef.current = next;
      drawFrameAt.current(next);

      const curSceneIdx = getSceneAtTime(video.scenes, next).index;
      if (now - lastUiSync >= 200 || curSceneIdx !== lastSceneIdx) {
        lastUiSync = now;
        lastSceneIdx = curSceneIdx;
        setCurrentTime(next);
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, totalDuration, video.scenes]);

  // Redraw canvas whenever paused/seeked, switched video, or images finish loading
  useEffect(() => {
    drawFrameAt.current(timeRef.current);
  }, [currentTime, imagesTick, video.id]);

  const isEnded = currentTime >= totalDuration - 0.05;

  const handleTogglePlay = () => {
    if (isEnded) {
      timeRef.current = 0;
      setCurrentTime(0);
      spokenSceneRef.current = null;
      setIsPlaying(true);
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleSeek = (nextSec: number) => {
    const clamped = clampPlaybackTime(nextSec, totalDuration);
    timeRef.current = clamped;
    setCurrentTime(clamped);
    spokenSceneRef.current = null;
  };

  const handleJumpToScene = (sceneIdx: number) => {
    const startSec = getSceneStartTime(video.scenes, sceneIdx);
    handleSeek(startSec);
    setIsPlaying(true);
  };

  return (
    <div className="space-y-4">
      {/* 16:9 Cinema Frame */}
      <div className="relative overflow-hidden rounded-lg border border-[#d6c2e4] bg-[#160f1f] shadow-[0_18px_46px_-20px_rgba(20,10,36,0.65)]">
        <div className="relative aspect-video w-full">
          <canvas
            ref={canvasRef}
            data-testid="edu-video-canvas"
            aria-label={`Pemutar video edukasi: ${video.title}`}
            className="h-full w-full cursor-pointer object-cover"
            onClick={handleTogglePlay}
          />

          {/* Subtle center Play / Replay overlay when paused or ended */}
          {!isPlaying && (
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={isEnded ? 'Putar ulang video edukasi' : 'Putar video edukasi'}
              className="group absolute inset-0 flex cursor-pointer items-center justify-center bg-[#120b1c]/28 transition-colors hover:bg-[#120b1c]/18"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/40 bg-[#1a1420]/90 text-white shadow-[0_10px_30px_rgba(15,6,28,0.55)] transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#7a3fb8]">
                {isEnded ? (
                  <svg className="h-7 w-7" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M4 12a8 8 0 1 1 2.3 5.6M4 12V7m0 5h5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <svg className="ml-1 h-7 w-7" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8 5v14l11-7z" fill="currentColor" />
                  </svg>
                )}
              </span>
            </button>
          )}

          {/* Crisp Accessible Subtitle Overlay */}
          {showSubtitles && (
            <div
              aria-live="polite"
              data-testid="edu-video-subtitle"
              className="pointer-events-none absolute inset-x-4 bottom-3 flex justify-center sm:inset-x-8 sm:bottom-4"
            >
              <p className="m-0 max-w-[66ch] rounded bg-[#110b19]/84 px-3.5 py-2 text-center text-[13px] leading-[1.48] text-white sm:text-[14.5px]">
                {activeInfo.scene.subtitle}
              </p>
            </div>
          )}
        </div>

        {/* Cinema Transport Controls Bar */}
        <div className="border-t border-white/10 bg-[#1a1420] px-4 py-3 text-white">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 whitespace-nowrap rounded bg-[#c391ec] px-3.5 text-xs font-bold uppercase tracking-[0.04em] text-[#141414] transition hover:brightness-105"
            >
              {isPlaying ? 'Jeda' : isEnded ? 'Putar ulang' : 'Putar video'}
            </button>

            <div className="flex min-w-[140px] flex-1 items-center gap-2.5">
              <input
                type="range"
                aria-label="Garis waktu video"
                min={0}
                max={totalDuration}
                step={0.2}
                value={currentTime}
                onChange={(e) => handleSeek(Number(e.target.value))}
                className="h-1.5 flex-1 cursor-pointer accent-[#c391ec]"
              />
              <span
                data-testid="edu-video-timecode"
                className="font-mono shrink-0 text-xs tabular-nums text-[#e6d8f2]"
              >
                {formatVideoTime(currentTime)} / {formatVideoTime(totalDuration)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMusicEnabled((v) => !v)}
                aria-pressed={musicEnabled}
                className={`min-h-[36px] cursor-pointer whitespace-nowrap rounded border px-2.5 text-xs font-semibold transition-colors ${
                  musicEnabled
                    ? 'border-[#c391ec]/60 bg-[#c391ec]/20 text-[#f1dfff]'
                    : 'border-white/20 bg-white/5 text-[#cfc6d4] hover:bg-white/10'
                }`}
              >
                {musicEnabled ? 'Musik Sendu: Aktif' : 'Musik: Mati'}
              </button>
              <button
                type="button"
                onClick={() => setNarrationEnabled((v) => !v)}
                aria-pressed={narrationEnabled}
                className={`min-h-[36px] cursor-pointer whitespace-nowrap rounded border px-2.5 text-xs font-semibold transition-colors ${
                  narrationEnabled
                    ? 'border-[#c391ec]/60 bg-[#c391ec]/20 text-[#f1dfff]'
                    : 'border-white/20 bg-white/5 text-[#cfc6d4] hover:bg-white/10'
                }`}
              >
                {narrationEnabled ? 'Narasi Lembut: Aktif' : 'Narasi: Mati'}
              </button>
              <button
                type="button"
                onClick={() => setShowSubtitles((v) => !v)}
                aria-pressed={showSubtitles}
                className={`min-h-[36px] cursor-pointer whitespace-nowrap rounded border px-2.5 text-xs font-semibold transition-colors ${
                  showSubtitles
                    ? 'border-[#c391ec]/60 bg-[#c391ec]/20 text-[#f1dfff]'
                    : 'border-white/20 bg-white/5 text-[#cfc6d4] hover:bg-white/10'
                }`}
              >
                CC
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Chapter Selector Strip */}
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-label text-[11px] font-semibold tracking-[0.05em] text-[#6a5c74]">
            DAFTAR BABAK VIDEO (KLIK UNTUK MELOMPAT)
          </span>
          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            aria-expanded={showTranscript}
            className="cursor-pointer whitespace-nowrap text-xs font-semibold text-[#7a3fb8] hover:underline"
          >
            {showTranscript ? 'Sembunyikan transkrip' : 'Baca transkrip narasi'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {video.scenes.map((scene, idx) => {
            const isCurrent = idx === activeInfo.index;
            const startTime = getSceneStartTime(video.scenes, idx);
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => handleJumpToScene(idx)}
                className={`cursor-pointer rounded-md border px-3 py-2.5 text-left transition-colors ${
                  isCurrent
                    ? 'border-[#7a3fb8] bg-[#f4e8fc] text-[#141414]'
                    : 'border-[#e3d7ea] bg-white text-[#443b4b] hover:border-[#c391ec] hover:bg-[#faf4fc]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[10.5px] font-semibold text-[#7a3fb8]">
                  <span className="truncate">{scene.chapterLabel}</span>
                  <span className="font-mono shrink-0 tabular-nums text-[#6a5c74]">
                    {formatVideoTime(startTime)}
                  </span>
                </div>
                <div className="mt-1 line-clamp-2 text-[12px] font-medium leading-snug text-[#141414]">
                  {scene.headline}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accessible Full Video Transcript */}
      {showTranscript && (
        <div className="rounded-lg border border-[#e3d7ea] bg-[#faf5fc] p-4 sm:p-5">
          <div className="font-mono-label text-[11px] font-semibold tracking-[0.06em] text-[#7a3fb8]">
            TRANSKRIP NARASI VIDEO
          </div>
          <ol className="mt-3 m-0 list-none space-y-2.5 p-0 text-sm text-[#2d2633]">
            {video.scenes.map((scene, idx) => (
              <li
                key={scene.id}
                className={`rounded px-2.5 py-2 ${
                  idx === activeInfo.index ? 'bg-[#efe0fa]' : ''
                }`}
              >
                <div className="text-xs font-bold text-[#6b2ea8]">
                  {scene.chapterLabel} ·{' '}
                  {formatVideoTime(getSceneStartTime(video.scenes, idx))}
                </div>
                <p className="mt-0.5 mb-0 leading-relaxed">{scene.narration}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
