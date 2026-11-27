import { AspectRatioId, StylePresetId } from '../types/studio';

export const ASPECT_RATIOS: Record<
  AspectRatioId,
  { label: string; platform: string; width: number; height: number; exportWidth: number; exportHeight: number }
> = {
  '1:1': {
    label: '1:1',
    platform: 'Square',
    width: 1024,
    height: 1024,
    exportWidth: 1080,
    exportHeight: 1080,
  },
  '9:16': {
    label: '9:16',
    platform: 'TikTok / Reels',
    width: 720,
    height: 1280,
    exportWidth: 720,
    exportHeight: 1280,
  },
  '16:9': {
    label: '16:9',
    platform: 'YouTube',
    width: 1280,
    height: 720,
    exportWidth: 1280,
    exportHeight: 720,
  },
  '4:5': {
    label: '4:5',
    platform: 'Instagram',
    width: 864,
    height: 1080,
    exportWidth: 864,
    exportHeight: 1080,
  },
};

export const STYLE_PRESETS: Array<{
  id: StylePresetId;
  label: string;
  promptSuffix: string;
  lightingHint: string;
}> = [
  {
    id: 'photorealistic',
    label: 'Photorealistic',
    promptSuffix: 'hyper-detailed raw photography, natural skin and surface textures, 85mm prime lens, f/1.8 shallow depth of field',
    lightingHint: 'soft natural golden hour rim lighting, volumetric shadows',
  },
  {
    id: 'anime',
    label: 'Anime',
    promptSuffix: 'high-craft anime illustration, Makoto Shinkai inspired cel shading, crisp linework, luminous sky gradients',
    lightingHint: 'dramatic twilight sunbeams, atmospheric lens bloom',
  },
  {
    id: 'cyberpunk',
    label: 'Cyberpunk',
    promptSuffix: 'futuristic cyberpunk scene, rain-slicked asphalt reflections, sleek high-tech architecture, blade runner atmosphere',
    lightingHint: 'electric violet and cobalt neon rim lighting, moody nocturnal haze',
  },
  {
    id: '3d-render',
    label: '3D Render',
    promptSuffix: 'stylized Pixar-grade 3D character render, Octane subsurface scattering, handcrafted micro-textures, studio diorama',
    lightingHint: 'warm key light with cool ambient bounce, soft studio shadows',
  },
  {
    id: 'cinematic',
    label: 'Cinematic Movie',
    promptSuffix: 'anamorphic 35mm cinema film still, Hollywood color grading, subtle film grain, sweeping wide-angle composition',
    lightingHint: 'chiaroscuro dramatic key light, atmospheric haze and depth',
  },
  {
    id: 'digital-art',
    label: 'Digital Art',
    promptSuffix: 'masterpiece digital concept art, expressive painterly brushwork, intricate environmental storytelling, rich contrast',
    lightingHint: 'epic god-rays breaking through clouds, dramatic focal glow',
  },
  {
    id: 'logo-vector',
    label: 'Logo / Vector',
    promptSuffix: 'minimalist modern vector emblem design, clean geometric symmetry, crisp sharp edges, centered balanced layout on solid dark slate',
    lightingHint: 'subtle metallic bevel highlights, clean studio presentation',
  },
];

export function enhancePrompt(rawPrompt: string, styleId: StylePresetId): string {
  const base = rawPrompt.trim();
  if (!base) {
    return 'A dramatic futuristic observatory perched on a misty alpine peak at twilight, volumetric golden rim lighting, 35mm anamorphic cinema lens, ultra-detailed editorial composition';
  }

  const preset = STYLE_PRESETS.find((s) => s.id === styleId) || STYLE_PRESETS[0];
  const lower = base.toLowerCase();

  const additions: string[] = [];
  if (!lower.includes('light') && !lower.includes('shadow') && !lower.includes('glow')) {
    additions.push(preset.lightingHint);
  }
  if (!lower.includes('lens') && !lower.includes('angle') && !lower.includes('shot') && styleId !== 'logo-vector') {
    additions.push('dynamic rule-of-thirds composition, crisp focal depth');
  }
  if (!lower.includes(preset.label.toLowerCase())) {
    additions.push(preset.promptSuffix);
  }

  return `${base.replace(/[,.\s]+$/, '')}, ${additions.join(', ')}, ultra-crisp 8k visual fidelity`;
}

export function buildPollinationsUrl(
  prompt: string,
  aspectRatio: AspectRatioId,
  styleId: StylePresetId,
  seed?: number
): string {
  const dims = ASPECT_RATIOS[aspectRatio];
  const preset = STYLE_PRESETS.find((s) => s.id === styleId);
  const fullPrompt = preset && !prompt.toLowerCase().includes(preset.label.toLowerCase())
    ? `${prompt.trim()}, ${preset.promptSuffix}`
    : prompt.trim();

  const encodedPrompt = encodeURIComponent(fullPrompt);
  const resolvedSeed = seed ?? Math.floor(Math.random() * 1_000_000);
  return `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${dims.width}&height=${dims.height}&nologo=true&seed=${resolvedSeed}`;
}

/**
 * Fetches an image and returns a local object URL so HTML5 Canvas operations
 * (filters, text overlays, PNG download, and MediaRecorder captureStream)
 * execute cleanly without CORS canvas tainting.
 */
export async function fetchCorsSafeImageUrl(remoteUrl: string): Promise<string> {
  // Local relative/asset paths or data/blob URLs are already same-origin safe
  if (
    remoteUrl.startsWith('/') ||
    remoteUrl.startsWith('blob:') ||
    remoteUrl.startsWith('data:')
  ) {
    return remoteUrl;
  }

  const response = await fetch(remoteUrl, { mode: 'cors' });
  if (!response.ok) {
    throw new Error(`Image generator returned status ${response.status}`);
  }
  const blob = await response.blob();
  return URL.createObjectURL(blob);
}
