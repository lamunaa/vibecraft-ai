import { useEffect, useState } from 'react';
import { AdSpace } from './components/AdSpace';
import { Footer } from './components/Footer';
import { ImageStudio } from './components/ImageStudio';
import { LegalPages } from './components/LegalPages';
import { Navbar } from './components/Navbar';
import { SeoGuide } from './components/SeoGuide';
import { TemplatesLibrary } from './components/TemplatesLibrary';
import { VideoMaker } from './components/VideoMaker';
import { VIRAL_TEMPLATES } from './data/templates';
import {
  AppTab,
  AspectRatioId,
  CaptionStyle,
  GeneratedHistoryItem,
  LegalSection,
  StylePresetId,
  VideoScene,
  ViralTemplate,
} from './types/studio';

function resolveRouteState(pathname: string): { tab: AppTab; legal: LegalSection } {
  const clean = pathname.replace(/\/+$/, '') || '/';
  switch (clean) {
    case '/video-maker':
      return { tab: 'video', legal: 'about' };
    case '/templates':
      return { tab: 'templates', legal: 'about' };
    case '/about':
      return { tab: 'legal', legal: 'about' };
    case '/contact':
      return { tab: 'legal', legal: 'contact' };
    case '/privacy-policy':
      return { tab: 'legal', legal: 'privacy' };
    case '/terms-of-service':
      return { tab: 'legal', legal: 'terms' };
    default:
      return { tab: 'image', legal: 'about' };
  }
}

function getPathForState(tab: AppTab, legal: LegalSection): string {
  if (tab === 'video') return '/video-maker';
  if (tab === 'templates') return '/templates';
  if (tab === 'legal') {
    if (legal === 'contact') return '/contact';
    if (legal === 'privacy') return '/privacy-policy';
    if (legal === 'terms') return '/terms-of-service';
    return '/about';
  }
  return '/';
}

function templateToScenes(template: ViralTemplate): VideoScene[] {
  return template.scenes.map((s, idx) => ({
    id: `scene-${template.id}-${idx}-${Date.now()}`,
    prompt: s.prompt,
    imageUrl: s.imageUrl || template.thumbnailUrl,
    duration: s.duration,
    motion: s.motion,
    transition: s.transition,
    caption: s.caption,
  }));
}

export default function App() {
  const initialTemplate = VIRAL_TEMPLATES[0];
  const initialRoute = resolveRouteState(
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  const [activeTab, setActiveTab] = useState<AppTab>(initialRoute.tab);
  const [legalSection, setLegalSection] = useState<LegalSection>(initialRoute.legal);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const onPopState = () => {
      const next = resolveRouteState(window.location.pathname);
      setActiveTab(next.tab);
      setLegalSection(next.legal);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (tab: AppTab, legal: LegalSection = legalSection) => {
    setActiveTab(tab);
    setLegalSection(legal);
    const nextPath = getPathForState(tab, legal);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Image Studio State
  const [imagePrompt, setImagePrompt] = useState(
    'Futuristic sculpted matte-black sneaker hovering over wet basalt street in rainy Tokyo night, electric violet and blue reflections'
  );
  const [imageStyle, setImageStyle] = useState<StylePresetId>('cyberpunk');
  const [imageAspectRatio, setImageAspectRatio] = useState<AspectRatioId>('9:16');
  const [activeImageUrl, setActiveImageUrl] = useState<string>(
    '/src/assets/images/template_cyberpunk_sneaker_1795773460706.jpg'
  );
  const [history, setHistory] = useState<GeneratedHistoryItem[]>([
    {
      id: 'initial-sample-1',
      prompt: 'Futuristic sculpted matte-black sneaker in rainy Tokyo night',
      enhancedPrompt: '',
      style: 'cyberpunk',
      aspectRatio: '9:16',
      imageUrl: '/src/assets/images/template_cyberpunk_sneaker_1795773460706.jpg',
      createdAt: Date.now(),
    },
  ]);

  // Video Maker State (starts pre-populated with 60s Stoic Reel so preview/export works immediately)
  const [videoScenes, setVideoScenes] = useState<VideoScene[]>(() =>
    templateToScenes(initialTemplate)
  );
  const [videoAspectRatio, setVideoAspectRatio] = useState<AspectRatioId>(
    initialTemplate.aspectRatio
  );
  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>(
    initialTemplate.captionStyle
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const handleAddHistory = (item: GeneratedHistoryItem) => {
    setHistory((prev) => [item, ...prev].slice(0, 12));
  };

  const handleSendImageToVideo = (imageUrl: string, promptText: string) => {
    const newScene: VideoScene = {
      id: `scene-from-studio-${Date.now()}`,
      prompt: promptText || 'Custom AI visual scene',
      imageUrl,
      duration: 6,
      motion: 'zoom-in',
      transition: 'dissolve',
      caption: 'CRAFTED IN VIBECRAFT AI.',
    };

    setVideoScenes((prev) => {
      const currentTotal = prev.reduce((s, item) => s + item.duration, 0);
      if (currentTotal + newScene.duration <= 60) {
        return [newScene, ...prev];
      }
      // Replace first scene frame if storyboard is already at 60s
      const updated = [...prev];
      updated[0] = {
        ...updated[0],
        imageUrl,
        prompt: promptText || updated[0].prompt,
      };
      return updated;
    });
    setVideoAspectRatio(imageAspectRatio);
    navigateTo('video');
    showToast('Visual added to your 60s Video Maker storyboard.');
  };

  const handleUseTemplateVideo = (template: ViralTemplate) => {
    setVideoScenes(templateToScenes(template));
    setVideoAspectRatio(template.aspectRatio);
    setCaptionStyle(template.captionStyle);
    navigateTo('video');
    showToast(`Loaded "${template.title}" into 60s Video Maker.`);
  };

  const handleUseTemplateImage = (template: ViralTemplate) => {
    setImagePrompt(template.leadPrompt);
    setImageStyle(template.stylePreset);
    setImageAspectRatio(template.aspectRatio);
    setActiveImageUrl(template.thumbnailUrl);
    navigateTo('image');
    showToast(`Loaded "${template.title}" prompt into AI Image Studio.`);
  };

  const handleNavigateLegal = (section: LegalSection) => {
    navigateTo('legal', section);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F19] text-slate-100">
      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => navigateTo(tab)}
        onStartReel={() => navigateTo('video')}
      />

      {/* Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-lg border border-violet-500/40 bg-[#111827] px-4 py-3 text-xs font-medium text-white shadow-xl"
        >
          {toastMessage}
        </div>
      )}

      <main className="flex-1">
        {/* Compact Studio Header + Top AdSense Placement */}
        <div className="pt-5 pb-2">
          {activeTab !== 'legal' && activeTab !== 'templates' && (
            <div className="mx-auto max-w-[1440px] px-4 pb-5 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {activeTab === 'image'
                      ? 'AI Image Studio & Quick Photo Editor'
                      : '60-Second Viral Video & Reel Maker'}
                  </h1>
                  <p className="mt-1 text-sm text-slate-400">
                    {activeTab === 'image'
                      ? 'Generate crisp visuals for free, grade colors, add bold quote overlays, and export PNGs.'
                      : 'Build multi-scene 60s reels with Ken Burns motion, viral captions, audio tracks, and browser video export.'}
                  </p>
                </div>

                {/* Quick Studio Switcher */}
                <div className="flex items-center gap-1 rounded-lg border border-[#1F2937] bg-[#111827] p-1 w-fit shrink-0">
                  <button
                    type="button"
                    onClick={() => navigateTo('image')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      activeTab === 'image'
                        ? 'bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Image Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('video')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      activeTab === 'video'
                        ? 'bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Video Maker
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Top Leaderboard AdSense Container */}
          <AdSpace slotLabel="Header Leaderboard Slot" />
        </div>

        {/* Main Active Workspace */}
        {activeTab === 'image' && (
          <ImageStudio
            prompt={imagePrompt}
            setPrompt={setImagePrompt}
            stylePreset={imageStyle}
            setStylePreset={setImageStyle}
            aspectRatio={imageAspectRatio}
            setAspectRatio={setImageAspectRatio}
            activeImageUrl={activeImageUrl}
            setActiveImageUrl={setActiveImageUrl}
            history={history}
            onAddHistory={handleAddHistory}
            onSendToVideo={handleSendImageToVideo}
          />
        )}

        {activeTab === 'video' && (
          <VideoMaker
            scenes={videoScenes}
            setScenes={setVideoScenes}
            aspectRatio={videoAspectRatio}
            setAspectRatio={setVideoAspectRatio}
            captionStyle={captionStyle}
            setCaptionStyle={setCaptionStyle}
            stylePreset={imageStyle}
          />
        )}

        {activeTab === 'templates' && (
          <TemplatesLibrary
            onUseTemplateVideo={handleUseTemplateVideo}
            onUseTemplateImage={handleUseTemplateImage}
          />
        )}

        {activeTab === 'legal' && (
          <LegalPages
            activeSection={legalSection}
            onSelectSection={(section) => navigateTo('legal', section)}
          />
        )}

        {/* Bottom Workspace AdSense Placement */}
        <div className="pt-4">
          <AdSpace slotLabel="Below Studio Content Slot" />
        </div>

        {/* AdSense-Ready SEO Guide & FAQ (displayed on studio & templates views) */}
        {activeTab !== 'legal' && <SeoGuide />}
      </main>

      <Footer
        onNavigateTab={(tab) => navigateTo(tab)}
        onNavigateLegal={handleNavigateLegal}
      />
    </div>
  );
}
