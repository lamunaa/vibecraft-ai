import {
  ArrowDown,
  ArrowUp,
  Download,
  Film,
  Loader2,
  Music,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AspectRatioId,
  CaptionStyle,
  KenBurnsMotion,
  SceneTransition,
  StylePresetId,
  VideoScene,
} from '../types/studio';
import {
  ASPECT_RATIOS,
  buildPollinationsUrl,
  fetchCorsSafeImageUrl,
} from '../utils/pollinations';

interface VideoMakerProps {
  scenes: VideoScene[];
  setScenes: React.Dispatch<React.SetStateAction<VideoScene[]>>;
  aspectRatio: AspectRatioId;
  setAspectRatio: (ratio: AspectRatioId) => void;
  captionStyle: CaptionStyle;
  setCaptionStyle: (style: CaptionStyle) => void;
  stylePreset: StylePresetId;
}

const MAX_VIDEO_SECONDS = 60;

const MOTION_OPTIONS: Array<{ id: KenBurnsMotion; label: string }> = [
  { id: 'zoom-in', label: 'Ken Burns Zoom In' },
  { id: 'zoom-out', label: 'Ken Burns Zoom Out' },
  { id: 'pan-left', label: 'Smooth Pan Left' },
  { id: 'pan-right', label: 'Smooth Pan Right' },
];

const TRANSITION_OPTIONS: Array<{ id: SceneTransition; label: string }> = [
  { id: 'dissolve', label: 'Cross Dissolve' },
  { id: 'fade', label: 'Fade Through Black' },
  { id: 'cut', label: 'Hard Cut' },
];

const CAPTION_STYLES: Array<{ id: CaptionStyle; label: string }> = [
  { id: 'viral-yellow', label: 'TikTok Bold Yellow' },
  { id: 'clean-white', label: 'Reels Clean White' },
  { id: 'violet-glow', label: 'Violet Neon Glow' },
];

function formatTimecode(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  const tenths = Math.floor((clamped % 1) * 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

function pickBestVideoMimeType(): { mimeType: string; extension: string } {
  if (typeof MediaRecorder === 'undefined') {
    return { mimeType: 'video/webm', extension: 'webm' };
  }
  const candidates = [
    { mimeType: 'video/webm;codecs=vp9,opus', extension: 'webm' },
    { mimeType: 'video/webm;codecs=vp8,opus', extension: 'webm' },
    { mimeType: 'video/webm;codecs=vp9', extension: 'webm' },
    { mimeType: 'video/webm', extension: 'webm' },
    { mimeType: 'video/mp4', extension: 'mp4' },
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return { mimeType: 'video/webm', extension: 'webm' };
}

/**
 * Draws a single frame of an image with cover-fit + Ken Burns motion.
 */
function drawKenBurnsImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
  motion: KenBurnsMotion,
  progress: number,
  alpha = 1
) {
  const imgW = img.naturalWidth || width;
  const imgH = img.naturalHeight || height;
  const coverScale = Math.max(width / imgW, height / imgH);

  // Smooth easeInOutSine
  const eased = 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, progress)));

  let zoom = 1.08;
  let panX = 0;
  let panY = 0;

  if (motion === 'zoom-in') {
    zoom = 1.02 + eased * 0.16;
  } else if (motion === 'zoom-out') {
    zoom = 1.18 - eased * 0.16;
  } else if (motion === 'pan-left') {
    zoom = 1.14;
    panX = (0.5 - eased) * 0.1 * width;
  } else if (motion === 'pan-right') {
    zoom = 1.14;
    panX = (eased - 0.5) * 0.1 * width;
  }

  const drawW = imgW * coverScale * zoom;
  const drawH = imgH * coverScale * zoom;
  const drawX = (width - drawW) / 2 + panX;
  const drawY = (height - drawH) / 2 + panY;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();
}

/**
 * Renders animated viral captions/subtitles onto the video canvas.
 */
function drawViralCaption(
  ctx: CanvasRenderingContext2D,
  caption: string,
  width: number,
  height: number,
  localTime: number,
  sceneDuration: number,
  style: CaptionStyle
) {
  const text = caption.trim();
  if (!text) return;

  // Bottom contrast scrim so captions stay readable across bright scenes
  const scrim = ctx.createLinearGradient(0, height * 0.58, 0, height);
  scrim.addColorStop(0, 'rgba(0, 0, 0, 0)');
  scrim.addColorStop(1, 'rgba(0, 0, 0, 0.72)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, height * 0.58, width, height * 0.42);

  // Pop-in animation in first 0.25s
  const popProgress = Math.min(1, localTime / 0.24);
  const popScale = 0.9 + 0.1 * (1 - Math.pow(1 - popProgress, 3));
  const fadeOut = localTime > sceneDuration - 0.25 ? Math.max(0, (sceneDuration - localTime) / 0.25) : 1;

  const baseScale = Math.min(width, height) / 720;
  const fontSize = Math.round((width > height ? 38 : 42) * baseScale);
  const maxWidth = width * 0.86;

  ctx.save();
  ctx.globalAlpha = popProgress * fadeOut;
  ctx.translate(width / 2, height * 0.78);
  ctx.scale(popScale, popScale);
  ctx.translate(-width / 2, -height * 0.78);

  ctx.font = `800 ${fontSize}px "Outfit", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const lineHeight = fontSize * 1.24;
  const totalBlockH = lines.length * lineHeight;
  const startY = height * 0.78 - totalBlockH / 2 + lineHeight / 2;

  // Progressive word highlight index
  const wordsPerSec = Math.max(1, words.length / Math.max(1.5, sceneDuration * 0.75));
  const activeWordIdx = Math.min(words.length - 1, Math.floor(localTime * wordsPerSec));

  if (style === 'clean-white') {
    // Draw rounded dark backdrop bar behind lines
    const maxLineW = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const padX = 24 * baseScale;
    const padY = 14 * baseScale;
    const boxX = width / 2 - maxLineW / 2 - padX;
    const boxY = startY - lineHeight / 2 - padY;
    const boxW = maxLineW + padX * 2;
    const boxH = totalBlockH + padY * 2;

    ctx.fillStyle = 'rgba(11, 15, 25, 0.82)';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 12 * baseScale);
    ctx.fill();
  }

  let runningWordCounter = 0;
  lines.forEach((line, lineIndex) => {
    const y = startY + lineIndex * lineHeight;
    const lineWords = line.split(' ');

    if (style === 'viral-yellow') {
      // Classic TikTok / Reels thick black stroke + vibrant yellow highlight
      ctx.lineWidth = Math.max(5, fontSize * 0.18);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#000000';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 10;
      ctx.strokeText(line, width / 2, y);

      // Draw word by word so active word pops white vs viral yellow
      const totalLineW = ctx.measureText(line).width;
      let cursorX = width / 2 - totalLineW / 2;
      ctx.textAlign = 'left';
      lineWords.forEach((word, wIdx) => {
        const wordStr = wIdx < lineWords.length - 1 ? `${word} ` : word;
        const isCurrent = runningWordCounter === activeWordIdx;
        ctx.fillStyle = isCurrent ? '#FFFFFF' : '#FACC15';
        ctx.fillText(wordStr, cursorX, y);
        cursorX += ctx.measureText(wordStr).width;
        runningWordCounter++;
      });
      ctx.textAlign = 'center';
    } else if (style === 'violet-glow') {
      ctx.lineWidth = Math.max(4, fontSize * 0.14);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#0B0F19';
      ctx.shadowColor = '#7C3AED';
      ctx.shadowBlur = 18;
      ctx.strokeText(line, width / 2, y);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(line, width / 2, y);
      runningWordCounter += lineWords.length;
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(line, width / 2, y);
      runningWordCounter += lineWords.length;
    }
  });

  ctx.restore();
}

function drawFrameAtTime(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  scenes: VideoScene[],
  imageMap: Map<string, HTMLImageElement>,
  captionStyle: CaptionStyle
) {
  ctx.fillStyle = '#0B0F19';
  ctx.fillRect(0, 0, width, height);

  if (scenes.length === 0) return;

  let elapsed = 0;
  let activeIdx = scenes.length - 1;
  let localTime = 0;

  for (let i = 0; i < scenes.length; i++) {
    const dur = scenes[i].duration;
    if (timeSec <= elapsed + dur || i === scenes.length - 1) {
      activeIdx = i;
      localTime = Math.max(0, Math.min(dur, timeSec - elapsed));
      break;
    }
    elapsed += dur;
  }

  const scene = scenes[activeIdx];
  const progress = scene.duration > 0 ? localTime / scene.duration : 0;
  const img = imageMap.get(scene.imageUrl);

  const transWindow = Math.min(0.6, scene.duration * 0.25);
  const timeLeft = scene.duration - localTime;

  if (img) {
    let alpha = 1;
    if (scene.transition === 'fade') {
      if (localTime < transWindow) {
        alpha = Math.min(1, localTime / transWindow);
      } else if (timeLeft < transWindow && activeIdx < scenes.length - 1) {
        alpha = Math.max(0, timeLeft / transWindow);
      }
    }

    drawKenBurnsImage(ctx, img, width, height, scene.motion, progress, alpha);

    // Cross-dissolve into next scene
    if (
      scene.transition === 'dissolve' &&
      timeLeft < transWindow &&
      activeIdx < scenes.length - 1
    ) {
      const nextScene = scenes[activeIdx + 1];
      const nextImg = imageMap.get(nextScene.imageUrl);
      if (nextImg) {
        const dissolveAlpha = 1 - timeLeft / transWindow;
        drawKenBurnsImage(
          ctx,
          nextImg,
          width,
          height,
          nextScene.motion,
          0,
          dissolveAlpha
        );
      }
    }
  } else {
    // Clean dark placeholder frame if image is still loading
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Scene ${activeIdx + 1}`, width / 2, height / 2);
  }

  drawViralCaption(
    ctx,
    scene.caption,
    width,
    height,
    localTime,
    scene.duration,
    captionStyle
  );
}

export function VideoMaker({
  scenes,
  setScenes,
  aspectRatio,
  setAspectRatio,
  captionStyle,
  setCaptionStyle,
  stylePreset,
}: VideoMakerProps) {
  const [selectedSceneId, setSelectedSceneId] = useState<string>(scenes[0]?.id ?? '');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  // Audio upload state
  const [audioFile, setAudioFile] = useState<{ name: string; url: string } | null>(null);
  const [audioVolume, setAudioVolume] = useState(80);

  // Video Export state
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatusText, setExportStatusText] = useState('');
  const [exportedVideoUrl, setExportedVideoUrl] = useState<string | null>(null);
  const [exportedExt, setExportedExt] = useState('webm');
  const [exportError, setExportError] = useState<string | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const exportAbortRef = useRef<{ cancel: () => void } | null>(null);

  const totalDuration = useMemo(
    () => scenes.reduce((sum, s) => sum + s.duration, 0),
    [scenes]
  );

  // Ensure selectedSceneId stays valid
  useEffect(() => {
    if (scenes.length > 0 && !scenes.some((s) => s.id === selectedSceneId)) {
      setSelectedSceneId(scenes[0].id);
    }
  }, [scenes, selectedSceneId]);

  // Preload all scene images into HTMLImageElement cache
  useEffect(() => {
    scenes.forEach((scene) => {
      if (!scene.imageUrl || imageCacheRef.current.has(scene.imageUrl)) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        imageCacheRef.current.set(scene.imageUrl, img);
        // Trigger a single preview frame draw when newly loaded
        const canvas = previewCanvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            drawFrameAtTime(
              ctx,
              canvas.width,
              canvas.height,
              currentTime,
              scenes,
              imageCacheRef.current,
              captionStyle
            );
          }
        }
      };
      img.src = scene.imageUrl;
    });
  }, [scenes, currentTime, captionStyle]);

  // Keep preview canvas sized to aspect ratio
  const dims = ASPECT_RATIOS[aspectRatio];

  // Draw frame whenever time, scenes, aspectRatio, or captionStyle changes
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const previewW = Math.round(dims.exportWidth * 0.75);
    const previewH = Math.round(dims.exportHeight * 0.75);
    if (canvas.width !== previewW || canvas.height !== previewH) {
      canvas.width = previewW;
      canvas.height = previewH;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawFrameAtTime(
      ctx,
      canvas.width,
      canvas.height,
      currentTime,
      scenes,
      imageCacheRef.current,
      captionStyle
    );
  }, [currentTime, scenes, dims, captionStyle]);

  // Preview Playback Loop
  useEffect(() => {
    if (!isPlaying) {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
      }
      return;
    }

    if (previewAudioRef.current && audioFile) {
      previewAudioRef.current.volume = audioVolume / 100;
      previewAudioRef.current.currentTime = currentTime % (previewAudioRef.current.duration || 60);
      previewAudioRef.current.play().catch(() => {});
    }

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      setCurrentTime((prev) => {
        const next = prev + dt;
        if (next >= totalDuration) {
          setIsPlaying(false);
          return 0;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, totalDuration, audioFile, audioVolume]);

  useEffect(() => {
    if (previewAudioRef.current) {
      previewAudioRef.current.volume = audioVolume / 100;
    }
  }, [audioVolume]);

  const updateScene = useCallback(
    (id: string, patch: Partial<VideoScene>) => {
      setScenes((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    },
    [setScenes]
  );

  const handleDurationChange = (id: string, requestedDuration: number) => {
    const otherTotal = scenes
      .filter((s) => s.id !== id)
      .reduce((sum, s) => sum + s.duration, 0);
    const maxAllowed = Math.max(2, MAX_VIDEO_SECONDS - otherTotal);
    const clamped = Math.max(2, Math.min(15, Math.min(maxAllowed, requestedDuration)));
    updateScene(id, { duration: clamped });
  };

  const handleAddScene = () => {
    const remaining = MAX_VIDEO_SECONDS - totalDuration;
    if (remaining < 2) {
      setExportError('Maximum 60-second video length reached. Shorten an existing scene to add another.');
      return;
    }
    setExportError(null);
    const newDuration = Math.min(8, remaining);
    const newScene: VideoScene = {
      id: `scene-${Date.now()}`,
      prompt: 'Cinematic golden hour horizon over misty mountain peaks, dramatic volumetric lighting',
      imageUrl: '/src/assets/images/template_fantasy_citadel_1795773489421.jpg',
      duration: newDuration,
      motion: 'zoom-in',
      transition: 'dissolve',
      caption: 'YOUR NEXT VIRAL MOMENT STARTS HERE.',
    };
    setScenes((prev) => [...prev, newScene]);
    setSelectedSceneId(newScene.id);
  };

  const handleRemoveScene = (id: string) => {
    if (scenes.length <= 1) return;
    setScenes((prev) => prev.filter((s) => s.id !== id));
  };

  const handleMoveScene = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= scenes.length) return;
    setScenes((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const handleGenerateSceneImage = async (scene: VideoScene) => {
    const promptText = scene.prompt.trim();
    if (!promptText) {
      updateScene(scene.id, { error: 'Enter a prompt for this scene first.' });
      return;
    }
    updateScene(scene.id, { isGenerating: true, error: null });
    try {
      const seed = Math.floor(Math.random() * 9_999_999);
      const remoteUrl = buildPollinationsUrl(promptText, aspectRatio, stylePreset, seed);
      const safeUrl = await fetchCorsSafeImageUrl(remoteUrl);
      updateScene(scene.id, { imageUrl: safeUrl, isGenerating: false, error: null });
    } catch (err) {
      updateScene(scene.id, {
        isGenerating: false,
        error: err instanceof Error ? err.message : 'Failed to generate scene visual.',
      });
    }
  };

  const handleUploadScenePhoto = (sceneId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    updateScene(sceneId, { imageUrl: objectUrl, error: null });
    e.target.value = '';
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (audioFile?.url) {
      URL.revokeObjectURL(audioFile.url);
    }
    const url = URL.createObjectURL(file);
    setAudioFile({ name: file.name, url });
    e.target.value = '';
  };

  const handleJumpToScene = (index: number) => {
    let start = 0;
    for (let i = 0; i < index; i++) {
      start += scenes[i].duration;
    }
    setCurrentTime(start + 0.05);
    setSelectedSceneId(scenes[index].id);
  };

  const handleExportVideo = async () => {
    if (isExporting || scenes.length === 0) return;

    if (typeof MediaRecorder === 'undefined') {
      setExportError('Your browser does not support MediaRecorder video export. Please use Chrome, Edge, or Firefox.');
      return;
    }

    setIsPlaying(false);
    setExportError(null);
    setIsExporting(true);
    setExportProgress(0);
    setExportStatusText('Preparing frames...');

    if (exportedVideoUrl) {
      URL.revokeObjectURL(exportedVideoUrl);
      setExportedVideoUrl(null);
    }

    try {
      // Ensure every scene image is loaded cleanly into memory before recording starts
      await Promise.all(
        scenes.map(
          (scene) =>
            new Promise<void>((resolve) => {
              if (imageCacheRef.current.has(scene.imageUrl)) {
                resolve();
                return;
              }
              const img = new Image();
              img.crossOrigin = 'anonymous';
              img.onload = () => {
                imageCacheRef.current.set(scene.imageUrl, img);
                resolve();
              };
              img.onerror = () => resolve();
              img.src = scene.imageUrl;
            })
        )
      );

      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = dims.exportWidth;
      exportCanvas.height = dims.exportHeight;
      const exportCtx = exportCanvas.getContext('2d');
      if (!exportCtx) {
        throw new Error('Could not initialize 2D export canvas.');
      }

      // Draw initial frame before captureStream
      drawFrameAtTime(
        exportCtx,
        exportCanvas.width,
        exportCanvas.height,
        0,
        scenes,
        imageCacheRef.current,
        captionStyle
      );

      const canvasStream = exportCanvas.captureStream(30);
      const tracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

      let audioCtx: AudioContext | null = null;
      let audioSource: AudioBufferSourceNode | null = null;

      if (audioFile) {
        try {
          audioCtx = new AudioContext();
          const res = await fetch(audioFile.url);
          const arrBuf = await res.arrayBuffer();
          const decoded = await audioCtx.decodeAudioData(arrBuf);
          audioSource = audioCtx.createBufferSource();
          audioSource.buffer = decoded;
          audioSource.loop = true;

          const gainNode = audioCtx.createGain();
          gainNode.gain.value = audioVolume / 100;

          const dest = audioCtx.createMediaStreamDestination();
          audioSource.connect(gainNode);
          gainNode.connect(dest);
          tracks.push(...dest.stream.getAudioTracks());
        } catch {
          // Proceed with video-only export if audio decoding fails
        }
      }

      const combinedStream = new MediaStream(tracks);
      const { mimeType, extension } = pickBestVideoMimeType();
      setExportedExt(extension);

      const recorder = new MediaRecorder(combinedStream, {
        mimeType,
        videoBitsPerSecond: 5_000_000,
      });

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunks.push(ev.data);
        }
      };

      let cancelled = false;
      let timerId = 0;

      const cleanup = () => {
        window.clearInterval(timerId);
        if (audioSource) {
          try {
            audioSource.stop();
          } catch {
            // ignore
          }
        }
        if (audioCtx) {
          audioCtx.close().catch(() => {});
        }
        tracks.forEach((t) => t.stop());
      };

      exportAbortRef.current = {
        cancel: () => {
          cancelled = true;
          cleanup();
          if (recorder.state !== 'inactive') {
            recorder.stop();
          }
          setIsExporting(false);
          setExportStatusText('');
        },
      };

      recorder.onstop = () => {
        cleanup();
        if (cancelled) return;
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setExportedVideoUrl(url);
        setExportProgress(100);
        setExportStatusText('Video ready to download');
        setIsExporting(false);
      };

      recorder.start(250);
      if (audioSource) {
        audioSource.start(0);
      }

      const startTimeMs = performance.now();
      const totalMs = totalDuration * 1000;

      timerId = window.setInterval(() => {
        if (cancelled) return;
        const elapsedMs = performance.now() - startTimeMs;
        const elapsedSec = Math.min(totalDuration, elapsedMs / 1000);

        drawFrameAtTime(
          exportCtx,
          exportCanvas.width,
          exportCanvas.height,
          elapsedSec,
          scenes,
          imageCacheRef.current,
          captionStyle
        );

        const pct = Math.min(99, Math.round((elapsedMs / totalMs) * 100));
        setExportProgress(pct);
        setExportStatusText(
          `Rendering ${formatTimecode(elapsedSec)} / ${formatTimecode(totalDuration)}`
        );

        if (elapsedMs >= totalMs) {
          window.clearInterval(timerId);
          if (recorder.state !== 'inactive') {
            recorder.stop();
          }
        }
      }, 1000 / 30);
    } catch (err) {
      setIsExporting(false);
      setExportError(
        err instanceof Error ? err.message : 'Video rendering failed in this browser.'
      );
    }
  };

  return (
    <section aria-label="60s Viral Video Maker" className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Workspace Toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1F2937] bg-[#111827] px-5 py-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Aspect Ratio */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">Format:</span>
            <div className="flex items-center gap-1 rounded-lg bg-[#0B0F19] p-1">
              {(Object.keys(ASPECT_RATIOS) as AspectRatioId[]).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  disabled={isExporting}
                  onClick={() => setAspectRatio(ratio)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors whitespace-nowrap ${
                    aspectRatio === ratio
                      ? 'bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>

          {/* Caption Style */}
          <div className="flex items-center gap-2">
            <label htmlFor="caption-style-select" className="text-xs font-semibold text-slate-400">
              Captions:
            </label>
            <select
              id="caption-style-select"
              disabled={isExporting}
              value={captionStyle}
              onChange={(e) => setCaptionStyle(e.target.value as CaptionStyle)}
              className="rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3 py-1.5 text-xs font-medium text-slate-200 focus:border-violet-500 focus:outline-none"
            >
              {CAPTION_STYLES.map((cs) => (
                <option key={cs.id} value={cs.id}>
                  {cs.label}
                </option>
              ))}
            </select>
          </div>

          {/* Audio Upload */}
          <div className="flex items-center gap-2">
            <input
              ref={audioInputRef}
              type="file"
              accept="audio/mp3,audio/wav,audio/mpeg,audio/ogg,audio/m4a,audio/*"
              onChange={handleAudioUpload}
              className="hidden"
            />
            {audioFile ? (
              <div className="flex items-center gap-2 rounded-lg border border-violet-500/40 bg-violet-600/15 px-3 py-1.5 text-xs text-violet-200">
                <Music className="h-3.5 w-3.5 shrink-0" />
                <span className="max-w-[140px] truncate">{audioFile.name}</span>
                <input
                  type="range"
                  aria-label="Audio volume"
                  min={0}
                  max={100}
                  value={audioVolume}
                  onChange={(e) => setAudioVolume(Number(e.target.value))}
                  className="studio-slider w-14"
                />
                <button
                  type="button"
                  aria-label="Remove audio"
                  onClick={() => {
                    URL.revokeObjectURL(audioFile.url);
                    setAudioFile(null);
                  }}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={isExporting}
                onClick={() => audioInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-white whitespace-nowrap"
              >
                <Music className="h-3.5 w-3.5 text-blue-400" />
                Add Audio (MP3/WAV)
              </button>
            )}
          </div>
        </div>

        {/* Duration Readout + Add Scene */}
        <div className="flex items-center gap-3">
          <div className="text-xs text-slate-400">
            Total Length:{' '}
            <span className="font-mono font-semibold tabular-nums text-white">
              {totalDuration}s
            </span>{' '}
            <span className="text-slate-500">/ {MAX_VIDEO_SECONDS}s max</span>
          </div>
          <button
            type="button"
            disabled={isExporting || totalDuration >= MAX_VIDEO_SECONDS}
            onClick={handleAddScene}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-violet-500 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Scene
          </button>
        </div>
      </div>

      {audioFile && (
        <audio ref={previewAudioRef} src={audioFile.url} loop className="hidden" />
      )}

      {/* Main Two-Column Storyboard + Video Stage */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left: Multi-Scene Storyboard Editor */}
        <div className="lg:col-span-7 space-y-4">
          {scenes.map((scene, index) => {
            const isSelected = scene.id === selectedSceneId;
            return (
              <div
                key={scene.id}
                onClick={() => setSelectedSceneId(scene.id)}
                className={`rounded-xl border p-4 transition-colors ${
                  isSelected
                    ? 'border-violet-500/70 bg-[#111827]'
                    : 'border-[#1F2937] bg-[#111827]/75 hover:border-slate-700'
                }`}
              >
                {/* Scene Header */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 text-xs">
                    <span className="font-mono font-semibold tabular-nums text-violet-300">
                      Scene {String(index + 1).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span className="font-mono tabular-nums text-slate-400">
                      {scene.duration}s
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleJumpToScene(index);
                      }}
                      className="rounded-md border border-[#1F2937] bg-[#0B0F19] px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:text-white"
                    >
                      Preview Frame
                    </button>
                    <button
                      type="button"
                      aria-label="Move scene up"
                      disabled={index === 0 || isExporting}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveScene(index, -1);
                      }}
                      className="rounded-md border border-[#1F2937] bg-[#0B0F19] p-1 text-slate-400 hover:text-white disabled:opacity-35"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Move scene down"
                      disabled={index === scenes.length - 1 || isExporting}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveScene(index, 1);
                      }}
                      className="rounded-md border border-[#1F2937] bg-[#0B0F19] p-1 text-slate-400 hover:text-white disabled:opacity-35"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete scene"
                      disabled={scenes.length <= 1 || isExporting}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveScene(scene.id);
                      }}
                      className="rounded-md border border-[#1F2937] bg-[#0B0F19] p-1 text-slate-400 hover:text-red-400 disabled:opacity-35"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Scene Content Grid */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                  {/* Thumbnail + Media Actions */}
                  <div className="sm:col-span-4 space-y-2">
                    <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-[#1F2937] bg-[#0B0F19]">
                      {scene.isGenerating ? (
                        <div className="flex h-full flex-col items-center justify-center gap-1.5 text-xs text-slate-400">
                          <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
                          <span>Generating...</span>
                        </div>
                      ) : (
                        <img
                          src={scene.imageUrl}
                          alt={`Scene ${index + 1}`}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        disabled={scene.isGenerating || isExporting}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleGenerateSceneImage(scene);
                        }}
                        className="inline-flex items-center justify-center gap-1 rounded-md bg-gradient-to-r from-[#7C3AED] to-[#2563EB] px-2 py-1.5 text-[11px] font-semibold text-white hover:opacity-90 disabled:opacity-50"
                      >
                        <Sparkles className="h-3 w-3" />
                        AI Frame
                      </button>

                      <label className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-md border border-[#1F2937] bg-[#0B0F19] px-2 py-1.5 text-[11px] font-medium text-slate-300 hover:text-white">
                        <Upload className="h-3 w-3" />
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          disabled={isExporting}
                          onChange={(e) => handleUploadScenePhoto(scene.id, e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Scene Prompt, Caption, Duration & Motion */}
                  <div className="sm:col-span-8 space-y-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400">
                        AI Visual Prompt
                      </label>
                      <input
                        type="text"
                        disabled={isExporting}
                        value={scene.prompt}
                        onChange={(e) => updateScene(scene.id, { prompt: e.target.value })}
                        placeholder="Describe what happens visually in this scene..."
                        className="mt-1 w-full rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-400">
                        Viral Caption / Subtitle Overlay
                      </label>
                      <input
                        type="text"
                        disabled={isExporting}
                        value={scene.caption}
                        onChange={(e) => updateScene(scene.id, { caption: e.target.value })}
                        placeholder="Hook text displayed on video..."
                        className="mt-1 w-full rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3 py-1.5 text-xs font-medium text-amber-200 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-400">
                          Duration ({scene.duration}s)
                        </label>
                        <input
                          type="range"
                          disabled={isExporting}
                          min={2}
                          max={15}
                          value={scene.duration}
                          onChange={(e) =>
                            handleDurationChange(scene.id, Number(e.target.value))
                          }
                          className="studio-slider mt-2 w-full"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-slate-400">
                          Camera Motion
                        </label>
                        <select
                          disabled={isExporting}
                          value={scene.motion}
                          onChange={(e) =>
                            updateScene(scene.id, {
                              motion: e.target.value as KenBurnsMotion,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-[#1F2937] bg-[#0B0F19] px-2 py-1.5 text-[11px] text-slate-200 focus:border-violet-500 focus:outline-none"
                        >
                          {MOTION_OPTIONS.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-slate-400">
                          Transition
                        </label>
                        <select
                          disabled={isExporting}
                          value={scene.transition}
                          onChange={(e) =>
                            updateScene(scene.id, {
                              transition: e.target.value as SceneTransition,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-[#1F2937] bg-[#0B0F19] px-2 py-1.5 text-[11px] text-slate-200 focus:border-violet-500 focus:outline-none"
                        >
                          {TRANSITION_OPTIONS.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {scene.error && (
                      <p className="text-[11px] text-red-400">{scene.error}</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Sticky Column: Live Video Preview & Real Browser Export */}
        <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
          <div className="rounded-xl border border-[#1F2937] bg-[#111827] p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Film className="h-4 w-4 text-violet-400" />
                <h2 className="text-sm font-semibold text-white">Live Video Stage</h2>
              </div>
              <span className="font-mono text-xs tabular-nums text-slate-400">
                {formatTimecode(currentTime)} / {formatTimecode(totalDuration)}
              </span>
            </div>

            {/* Canvas Viewport */}
            <div className="flex min-h-[340px] items-center justify-center overflow-hidden rounded-lg border border-[#1F2937] bg-[#0B0F19] p-3">
              <canvas
                ref={previewCanvasRef}
                className="max-h-[440px] max-w-full rounded-md object-contain shadow-lg"
              />
            </div>

            {/* Scrubber & Playback Controls */}
            <div className="mt-4 space-y-3">
              <input
                type="range"
                aria-label="Video timeline scrubber"
                min={0}
                max={Math.max(1, totalDuration)}
                step={0.05}
                disabled={isExporting}
                value={currentTime}
                onChange={(e) => {
                  setIsPlaying(false);
                  setCurrentTime(Number(e.target.value));
                }}
                className="studio-slider w-full"
              />

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => setIsPlaying((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-violet-500 disabled:opacity-50"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" />
                        Play Preview
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    aria-label="Restart preview"
                    disabled={isExporting}
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentTime(0);
                    }}
                    className="inline-flex items-center justify-center rounded-lg border border-[#1F2937] bg-[#0B0F19] p-2 text-slate-400 hover:text-white disabled:opacity-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>

                {isExporting ? (
                  <button
                    type="button"
                    onClick={() => exportAbortRef.current?.cancel()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/15 px-3.5 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/25"
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancel Export
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleExportVideo}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
                  >
                    <Video className="h-3.5 w-3.5" />
                    Export Video ({totalDuration}s)
                  </button>
                )}
              </div>
            </div>

            {/* Live Export Progress Bar */}
            {isExporting && (
              <div className="mt-4 rounded-lg border border-violet-500/30 bg-[#0B0F19] p-3.5">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-violet-300">{exportStatusText}</span>
                  <span className="font-mono font-semibold tabular-nums text-white">
                    {exportProgress}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#1F2937]">
                  <div
                    className="h-full bg-gradient-to-r from-[#7C3AED] to-[#2563EB] transition-all duration-150"
                    style={{ width: `${exportProgress}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-slate-400">
                  Encoding frames and audio directly in your browser via MediaRecorder...
                </p>
              </div>
            )}

            {exportError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
              >
                {exportError}
              </div>
            )}

            {/* Rendered Playable Output + Download Button */}
            {exportedVideoUrl && !isExporting && (
              <div className="mt-4 space-y-3 rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-emerald-300">
                    Render Complete — Ready to Download
                  </span>
                  <a
                    href={exportedVideoUrl}
                    download={`vibecraft-reel-${totalDuration}s.${exportedExt}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Video
                  </a>
                </div>
                <video
                  src={exportedVideoUrl}
                  controls
                  playsInline
                  className="max-h-[260px] w-full rounded-md bg-black"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
