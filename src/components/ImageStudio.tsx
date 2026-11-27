import {
  Download,
  Film,
  ImagePlus,
  Loader2,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Type,
  Upload,
  Wand2,
} from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AspectRatioId,
  GeneratedHistoryItem,
  PhotoFilterId,
  StylePresetId,
  TextColorId,
  TextPosition,
} from '../types/studio';
import {
  ASPECT_RATIOS,
  STYLE_PRESETS,
  buildPollinationsUrl,
  enhancePrompt,
  fetchCorsSafeImageUrl,
} from '../utils/pollinations';

interface ImageStudioProps {
  prompt: string;
  setPrompt: (val: string) => void;
  stylePreset: StylePresetId;
  setStylePreset: (val: StylePresetId) => void;
  aspectRatio: AspectRatioId;
  setAspectRatio: (val: AspectRatioId) => void;
  activeImageUrl: string;
  setActiveImageUrl: (val: string) => void;
  history: GeneratedHistoryItem[];
  onAddHistory: (item: GeneratedHistoryItem) => void;
  onSendToVideo: (imageUrl: string, prompt: string) => void;
}

const FILTER_OPTIONS: Array<{ id: PhotoFilterId; label: string }> = [
  { id: 'none', label: 'Original' },
  { id: 'vintage', label: 'Vintage' },
  { id: 'neon', label: 'Neon' },
  { id: 'bw', label: 'B&W' },
];

const TEXT_COLORS: Array<{ id: TextColorId; label: string; hex: string }> = [
  { id: 'white', label: 'White', hex: '#FFFFFF' },
  { id: 'yellow', label: 'Viral Yellow', hex: '#FACC15' },
  { id: 'cyan', label: 'Electric Cyan', hex: '#22D3EE' },
];

export function ImageStudio({
  prompt,
  setPrompt,
  stylePreset,
  setStylePreset,
  aspectRatio,
  setAspectRatio,
  activeImageUrl,
  setActiveImageUrl,
  history,
  onAddHistory,
  onSendToVideo,
}: ImageStudioProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [enhancedNotice, setEnhancedNotice] = useState(false);

  // Picsart-style Quick Photo Editor state
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [filter, setFilter] = useState<PhotoFilterId>('none');
  const [overlayText, setOverlayText] = useState('');
  const [textPosition, setTextPosition] = useState<TextPosition>('bottom');
  const [textColor, setTextColor] = useState<TextColorId>('yellow');
  const [fontSize, setFontSize] = useState(44);
  const [activeEditorTab, setActiveEditorTab] = useState<'adjust' | 'text'>('adjust');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = loadedImageRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const targetW = img.naturalWidth || ASPECT_RATIOS[aspectRatio].width;
    const targetH = img.naturalHeight || ASPECT_RATIOS[aspectRatio].height;

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.clearRect(0, 0, targetW, targetH);
    ctx.save();

    // Build filter string cleanly
    const filterParts: string[] = [
      `brightness(${brightness}%)`,
      `contrast(${contrast}%)`,
      `saturate(${saturation}%)`,
    ];

    if (filter === 'vintage') {
      filterParts.push('sepia(42%)', 'contrast(108%)', 'brightness(96%)');
    } else if (filter === 'neon') {
      filterParts.push('saturate(155%)', 'contrast(120%)');
    } else if (filter === 'bw') {
      filterParts.push('grayscale(100%)', 'contrast(118%)');
    }

    if ('filter' in ctx) {
      ctx.filter = filterParts.join(' ');
    }

    ctx.drawImage(img, 0, 0, targetW, targetH);
    ctx.restore();

    // Secondary artistic filter grades (vignette / split-tone)
    if (filter === 'vintage') {
      const grad = ctx.createRadialGradient(
        targetW / 2,
        targetH / 2,
        Math.min(targetW, targetH) * 0.25,
        targetW / 2,
        targetH / 2,
        Math.max(targetW, targetH) * 0.72
      );
      grad.addColorStop(0, 'rgba(255, 210, 150, 0.04)');
      grad.addColorStop(1, 'rgba(28, 16, 8, 0.42)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, targetW, targetH);
    } else if (filter === 'neon') {
      const neonGrad = ctx.createLinearGradient(0, 0, targetW, targetH);
      neonGrad.addColorStop(0, 'rgba(124, 58, 237, 0.18)');
      neonGrad.addColorStop(1, 'rgba(37, 99, 235, 0.18)');
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = neonGrad;
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.restore();
    }

    // Draw custom text overlay (Meme / Quote maker)
    const trimmedText = overlayText.trim();
    if (trimmedText) {
      const scaleFactor = Math.max(targetW, targetH) / 1000;
      const resolvedFontPx = Math.round(fontSize * scaleFactor);
      ctx.save();
      ctx.font = `800 ${resolvedFontPx}px "Outfit", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const maxLineWidth = targetW * 0.86;
      const words = trimmedText.split(/\s+/);
      const lines: string[] = [];
      let currentLine = '';

      for (const word of words) {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        if (ctx.measureText(testLine).width > maxLineWidth && currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = testLine;
        }
      }
      if (currentLine) lines.push(currentLine);

      const lineHeight = resolvedFontPx * 1.22;
      const blockHeight = lines.length * lineHeight;
      let startY = targetH * 0.84 - blockHeight / 2 + lineHeight / 2;

      if (textPosition === 'top') {
        startY = targetH * 0.14 - blockHeight / 2 + lineHeight / 2;
        startY = Math.max(resolvedFontPx * 1.1, startY);
      } else if (textPosition === 'center') {
        startY = targetH / 2 - blockHeight / 2 + lineHeight / 2;
      } else {
        startY = Math.min(targetH - blockHeight + lineHeight / 2 - resolvedFontPx * 0.7, startY);
      }

      const colorHex = TEXT_COLORS.find((c) => c.id === textColor)?.hex ?? '#FFFFFF';
      ctx.lineWidth = Math.max(4, resolvedFontPx * 0.14);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.92)';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
      ctx.shadowBlur = 12;

      lines.forEach((line, index) => {
        const y = startY + index * lineHeight;
        ctx.strokeText(line, targetW / 2, y);
        ctx.fillStyle = colorHex;
        ctx.fillText(line, targetW / 2, y);
      });
      ctx.restore();
    }
  }, [aspectRatio, brightness, contrast, saturation, filter, overlayText, textPosition, textColor, fontSize]);

  // Load active image into Image element whenever activeImageUrl changes
  useEffect(() => {
    if (!activeImageUrl) return;
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!cancelled) {
        loadedImageRef.current = img;
        renderCanvas();
      }
    };
    img.onerror = () => {
      if (!cancelled) {
        setErrorMsg('Unable to decode image on canvas. Try regenerating or uploading a photo.');
      }
    };
    img.src = activeImageUrl;
    return () => {
      cancelled = true;
    };
  }, [activeImageUrl, renderCanvas]);

  // Re-render canvas when editor controls change
  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  const handleEnhancePrompt = () => {
    const improved = enhancePrompt(prompt, stylePreset);
    setPrompt(improved);
    setEnhancedNotice(true);
    setTimeout(() => setEnhancedNotice(false), 1800);
  };

  const handleGenerate = async () => {
    const basePrompt = prompt.trim();
    if (!basePrompt) {
      setErrorMsg('Enter a creative prompt first, or click Magic Enhance Prompt for inspiration.');
      return;
    }

    setErrorMsg(null);
    setIsGenerating(true);

    try {
      const seed = Math.floor(Math.random() * 9_999_999);
      const remoteUrl = buildPollinationsUrl(basePrompt, aspectRatio, stylePreset, seed);
      const safeUrl = await fetchCorsSafeImageUrl(remoteUrl);

      setActiveImageUrl(safeUrl);
      onAddHistory({
        id: `img-${Date.now()}`,
        prompt: basePrompt,
        enhancedPrompt: remoteUrl,
        style: stylePreset,
        aspectRatio,
        imageUrl: safeUrl,
        createdAt: Date.now(),
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Generation request failed. Please try again in a moment.';
      setErrorMsg(`Could not generate image (${message}). Try another prompt or check your network.`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUploadPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    const objectUrl = URL.createObjectURL(file);
    setActiveImageUrl(objectUrl);
    e.target.value = '';
  };

  const handleResetEdits = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setFilter('none');
    setOverlayText('');
    setTextPosition('bottom');
    setTextColor('yellow');
    setFontSize(44);
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `vibecraft-ai-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      setErrorMsg('Canvas export blocked by browser security on this image.');
    }
  };

  const handleSendCanvasToVideo = () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      onSendToVideo(activeImageUrl, prompt);
      return;
    }
    try {
      const dataUrl = canvas.toDataURL('image/png');
      onSendToVideo(dataUrl, prompt);
    } catch {
      onSendToVideo(activeImageUrl, prompt);
    }
  };

  return (
    <section aria-label="AI Image Studio" className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Studio Workspace Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Column: Prompt & Generation Controls */}
        <div className="lg:col-span-4 space-y-5 rounded-xl border border-[#1F2937] bg-[#111827] p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="image-prompt-input" className="text-sm font-semibold text-white">
                Creative Prompt
              </label>
              <button
                type="button"
                onClick={handleEnhancePrompt}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-600/15 px-2.5 py-1 text-xs font-medium text-violet-300 transition-colors hover:bg-violet-600/25 whitespace-nowrap shrink-0"
              >
                <Wand2 className="h-3.5 w-3.5" />
                {enhancedNotice ? 'Prompt Enhanced' : 'Magic Enhance Prompt'}
              </button>
            </div>
            <textarea
              id="image-prompt-input"
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your scene, subject, mood, or product..."
              className="mt-2.5 w-full resize-none rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3.5 py-2.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
          </div>

          {/* Style Presets */}
          <div>
            <span className="block text-sm font-semibold text-white">Style Preset</span>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {STYLE_PRESETS.map((preset) => {
                const selected = stylePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setStylePreset(preset.id)}
                    className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors whitespace-nowrap truncate ${
                      selected
                        ? 'border-violet-500 bg-violet-600/20 text-white'
                        : 'border-[#1F2937] bg-[#0B0F19] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Aspect Ratio Selector */}
          <div>
            <span className="block text-sm font-semibold text-white">Aspect Ratio</span>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {(Object.keys(ASPECT_RATIOS) as AspectRatioId[]).map((ratioId) => {
                const info = ASPECT_RATIOS[ratioId];
                const selected = aspectRatio === ratioId;
                return (
                  <button
                    key={ratioId}
                    type="button"
                    onClick={() => setAspectRatio(ratioId)}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition-colors whitespace-nowrap ${
                      selected
                        ? 'border-blue-500 bg-blue-600/20 text-white'
                        : 'border-[#1F2937] bg-[#0B0F19] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span className="font-mono font-semibold tabular-nums">{info.label}</span>
                    <span className="text-[11px] text-slate-400">{info.platform}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Actions */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleGenerate}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#2563EB] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating AI Visual...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Free Image
                </>
              )}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadPhoto}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#1F2937] bg-[#0B0F19] px-4 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-white"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload Own Photo to Edit
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-red-200"
            >
              {errorMsg}
            </div>
          )}
        </div>

        {/* Center/Right Column: Live HTML5 Canvas + Picsart-Style Quick Photo Editor */}
        <div className="lg:col-span-8 space-y-5">
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            {/* Live Canvas Preview */}
            <div className="xl:col-span-7 flex flex-col rounded-xl border border-[#1F2937] bg-[#111827] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="font-semibold text-white">Live Studio Canvas</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {ASPECT_RATIOS[aspectRatio].width}×{ASPECT_RATIOS[aspectRatio].height}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSendCanvasToVideo}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-violet-500/60 hover:text-white whitespace-nowrap shrink-0"
                  >
                    <Film className="h-3.5 w-3.5 text-violet-400" />
                    Send to Video Maker
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download PNG
                  </button>
                </div>
              </div>

              {/* Canvas Frame */}
              <div className="relative flex min-h-[380px] flex-1 items-center justify-center overflow-hidden rounded-lg border border-[#1F2937] bg-[#0B0F19] p-3">
                {isGenerating && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#0B0F19]/85 backdrop-blur-sm">
                    <Loader2 className="h-8 w-8 animate-spin text-violet-400" />
                    <p className="text-sm font-medium text-slate-200">
                      Rendering your image via Pollinations AI...
                    </p>
                    <p className="text-xs text-slate-400">Usually completes in 3–8 seconds</p>
                  </div>
                )}

                <canvas
                  ref={canvasRef}
                  className="max-h-[520px] max-w-full rounded-md object-contain shadow-lg"
                />
              </div>
            </div>

            {/* Picsart-Style Quick Photo Editor Panel */}
            <div className="xl:col-span-5 flex flex-col justify-between rounded-xl border border-[#1F2937] bg-[#111827] p-4">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-[#1F2937] pb-3">
                  <h2 className="text-sm font-semibold text-white">Quick Photo Editor</h2>
                  <button
                    type="button"
                    onClick={handleResetEdits}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition-colors hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                </div>

                {/* Editor Sub-tabs */}
                <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-lg bg-[#0B0F19] p-1">
                  <button
                    type="button"
                    onClick={() => setActiveEditorTab('adjust')}
                    className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors ${
                      activeEditorTab === 'adjust'
                        ? 'bg-[#1F2937] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Adjust & Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveEditorTab('text')}
                    className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors ${
                      activeEditorTab === 'text'
                        ? 'bg-[#1F2937] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Type className="h-3.5 w-3.5" />
                    Meme / Quote Text
                  </button>
                </div>

                {activeEditorTab === 'adjust' ? (
                  <div className="mt-4 space-y-4">
                    {/* Brightness */}
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <label htmlFor="brightness-slider" className="font-medium text-slate-300">
                          Brightness
                        </label>
                        <span className="font-mono tabular-nums text-slate-400">{brightness}%</span>
                      </div>
                      <input
                        id="brightness-slider"
                        type="range"
                        min={50}
                        max={150}
                        value={brightness}
                        onChange={(e) => setBrightness(Number(e.target.value))}
                        className="studio-slider w-full"
                      />
                    </div>

                    {/* Contrast */}
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <label htmlFor="contrast-slider" className="font-medium text-slate-300">
                          Contrast
                        </label>
                        <span className="font-mono tabular-nums text-slate-400">{contrast}%</span>
                      </div>
                      <input
                        id="contrast-slider"
                        type="range"
                        min={50}
                        max={150}
                        value={contrast}
                        onChange={(e) => setContrast(Number(e.target.value))}
                        className="studio-slider w-full"
                      />
                    </div>

                    {/* Saturation */}
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <label htmlFor="saturation-slider" className="font-medium text-slate-300">
                          Saturation
                        </label>
                        <span className="font-mono tabular-nums text-slate-400">{saturation}%</span>
                      </div>
                      <input
                        id="saturation-slider"
                        type="range"
                        min={0}
                        max={200}
                        value={saturation}
                        onChange={(e) => setSaturation(Number(e.target.value))}
                        className="studio-slider w-full"
                      />
                    </div>

                    {/* Color Filters */}
                    <div className="pt-1">
                      <span className="block text-xs font-medium text-slate-300">Studio Filters</span>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {FILTER_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setFilter(opt.id)}
                            className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                              filter === opt.id
                                ? 'border-violet-500 bg-violet-600/20 text-white'
                                : 'border-[#1F2937] bg-[#0B0F19] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 space-y-4">
                    <div>
                      <label htmlFor="quote-overlay-input" className="block text-xs font-medium text-slate-300">
                        Meme or Quote Overlay
                      </label>
                      <textarea
                        id="quote-overlay-input"
                        rows={3}
                        value={overlayText}
                        onChange={(e) => setOverlayText(e.target.value)}
                        placeholder="Type a bold hook, meme caption, or quote..."
                        className="mt-1.5 w-full resize-none rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-slate-300">Position</span>
                      <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                        {(['top', 'center', 'bottom'] as TextPosition[]).map((pos) => (
                          <button
                            key={pos}
                            type="button"
                            onClick={() => setTextPosition(pos)}
                            className={`rounded-lg border py-1.5 text-xs font-medium capitalize transition-colors ${
                              textPosition === pos
                                ? 'border-violet-500 bg-violet-600/20 text-white'
                                : 'border-[#1F2937] bg-[#0B0F19] text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {pos}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-slate-300">Text Color</span>
                      <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                        {TEXT_COLORS.map((col) => (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => setTextColor(col.id)}
                            className={`flex items-center justify-center gap-1.5 rounded-lg border py-1.5 text-[11px] font-medium transition-colors ${
                              textColor === col.id
                                ? 'border-violet-500 bg-violet-600/20 text-white'
                                : 'border-[#1F2937] bg-[#0B0F19] text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-full border border-white/20"
                              style={{ backgroundColor: col.hex }}
                            />
                            {col.label.split(' ').pop()}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <label htmlFor="fontsize-slider" className="font-medium text-slate-300">
                          Text Size
                        </label>
                        <span className="font-mono tabular-nums text-slate-400">{fontSize}px</span>
                      </div>
                      <input
                        id="fontsize-slider"
                        type="range"
                        min={24}
                        max={84}
                        value={fontSize}
                        onChange={(e) => setFontSize(Number(e.target.value))}
                        className="studio-slider w-full"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 border-t border-[#1F2937] pt-3 text-[11px] leading-relaxed text-slate-500">
                All filters, color grading, and quote overlays render directly on HTML5 Canvas for lossless PNG export.
              </div>
            </div>
          </div>

          {/* Session Generations Strip */}
          {history.length > 0 && (
            <div className="rounded-xl border border-[#1F2937] bg-[#111827] p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ImagePlus className="h-4 w-4 text-violet-400" />
                  <h3 className="text-xs font-semibold text-white">Recent Session Creations</h3>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {history.length} saved
                </span>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-1">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveImageUrl(item.imageUrl);
                      setPrompt(item.prompt);
                      setStylePreset(item.style);
                      setAspectRatio(item.aspectRatio);
                    }}
                    className={`group relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border transition-colors ${
                      activeImageUrl === item.imageUrl
                        ? 'border-violet-500 ring-1 ring-violet-500'
                        : 'border-[#1F2937] hover:border-slate-600'
                    }`}
                    title={item.prompt}
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.prompt}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
