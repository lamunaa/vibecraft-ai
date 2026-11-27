export type AppTab = 'image' | 'video' | 'templates' | 'legal';

export type LegalSection = 'about' | 'contact' | 'privacy' | 'terms';

export type AspectRatioId = '1:1' | '9:16' | '16:9' | '4:5';

export type StylePresetId =
  | 'photorealistic'
  | 'anime'
  | 'cyberpunk'
  | '3d-render'
  | 'cinematic'
  | 'digital-art'
  | 'logo-vector';

export type PhotoFilterId = 'none' | 'vintage' | 'neon' | 'bw';

export type TextPosition = 'top' | 'center' | 'bottom';

export type TextColorId = 'white' | 'yellow' | 'cyan';

export type KenBurnsMotion = 'zoom-in' | 'zoom-out' | 'pan-left' | 'pan-right';

export type SceneTransition = 'fade' | 'dissolve' | 'cut';

export type CaptionStyle = 'viral-yellow' | 'clean-white' | 'violet-glow';

export interface VideoScene {
  id: string;
  prompt: string;
  imageUrl: string;
  duration: number; // seconds (2 - 15)
  motion: KenBurnsMotion;
  transition: SceneTransition;
  caption: string;
  isGenerating?: boolean;
  error?: string | null;
}

export interface ViralTemplate {
  id: string;
  title: string;
  category: 'Reels & TikTok' | 'YouTube' | 'Product & Brand' | 'Storytelling';
  description: string;
  aspectRatio: AspectRatioId;
  stylePreset: StylePresetId;
  captionStyle: CaptionStyle;
  thumbnailUrl: string;
  leadPrompt: string;
  scenes: Array<{
    prompt: string;
    duration: number;
    motion: KenBurnsMotion;
    transition: SceneTransition;
    caption: string;
    imageUrl?: string;
  }>;
}

export interface GeneratedHistoryItem {
  id: string;
  prompt: string;
  enhancedPrompt: string;
  style: StylePresetId;
  aspectRatio: AspectRatioId;
  imageUrl: string;
  createdAt: number;
}
