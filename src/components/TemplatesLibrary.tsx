import { Film, ImageIcon, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { VIRAL_TEMPLATES } from '../data/templates';
import { ViralTemplate } from '../types/studio';

interface TemplatesLibraryProps {
  onUseTemplateVideo: (template: ViralTemplate) => void;
  onUseTemplateImage: (template: ViralTemplate) => void;
}

const CATEGORIES: Array<'All' | ViralTemplate['category']> = [
  'All',
  'Reels & TikTok',
  'YouTube',
  'Product & Brand',
  'Storytelling',
];

export function TemplatesLibrary({
  onUseTemplateVideo,
  onUseTemplateImage,
}: TemplatesLibraryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ViralTemplate['category']>('All');

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return VIRAL_TEMPLATES.filter((t) => {
      const matchesCat = selectedCategory === 'All' || t.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.leadPrompt.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  return (
    <section aria-label="Viral Templates Library" className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Header & Search Filter Bar */}
      <div className="mb-8 flex flex-col gap-5 border-b border-[#1F2937] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Viral Templates Library
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
            Load ready-made multi-scene storyboards, aspect ratios, Ken Burns camera motion, and high-converting AI prompts with one click.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates or niches..."
              aria-label="Search viral templates"
              className="w-full rounded-lg border border-[#1F2937] bg-[#111827] py-2 pl-9 pr-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none sm:w-64"
            />
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="mb-6 flex flex-wrap items-center gap-1.5 rounded-lg bg-[#111827] p-1.5 w-fit border border-[#1F2937]">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Templates Grid */}
      {filteredTemplates.length === 0 ? (
        <div className="rounded-xl border border-[#1F2937] bg-[#111827] p-12 text-center">
          <p className="text-sm font-medium text-slate-300">
            No templates match "{searchQuery}".
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
            className="mt-3 rounded-lg border border-[#1F2937] bg-[#0B0F19] px-4 py-2 text-xs font-semibold text-white hover:border-violet-500"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map((template) => {
            const totalSecs = template.scenes.reduce((sum, s) => sum + s.duration, 0);
            return (
              <article
                key={template.id}
                className="flex flex-col overflow-hidden rounded-xl border border-[#1F2937] bg-[#111827] transition-colors hover:border-slate-700"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#0B0F19]">
                  <img
                    src={template.thumbnailUrl}
                    alt={template.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111827] via-transparent to-transparent opacity-70"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span>{template.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{template.aspectRatio}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{totalSecs}s</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{template.scenes.length} Scenes</span>
                    </div>

                    <h2 className="mt-2 font-display text-lg font-semibold text-white">
                      {template.title}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                      {template.description}
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2.5 pt-4 border-t border-[#1F2937]">
                    <button
                      type="button"
                      onClick={() => onUseTemplateVideo(template)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#2563EB] px-3 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap"
                    >
                      <Film className="h-3.5 w-3.5" />
                      Use Video Template
                    </button>
                    <button
                      type="button"
                      onClick={() => onUseTemplateImage(template)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:text-white whitespace-nowrap"
                    >
                      <ImageIcon className="h-3.5 w-3.5 text-blue-400" />
                      Load Image Prompt
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
