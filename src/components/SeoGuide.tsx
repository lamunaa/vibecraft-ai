import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

const FAQS = [
  {
    q: 'Is VibeCraft AI completely free to use without sign-up?',
    a: 'Yes. Both the AI Image Studio and the 60-Second Viral Video Maker run free of charge with no account registration, credit card, or watermarks.',
  },
  {
    q: 'How does the 60-second video export work without a server?',
    a: 'VibeCraft AI uses your browser’s native HTML5 Canvas, Web Audio API, and MediaRecorder API to composite Ken Burns camera motion, scene transitions, animated captions, and optional background music directly on your device.',
  },
  {
    q: 'Are my uploaded photos and audio tracks private?',
    a: 'Yes. Any personal photos or MP3/WAV audio tracks you upload stay exclusively inside your local browser session memory and are never uploaded to external storage servers.',
  },
  {
    q: 'Which aspect ratios work best for TikTok, Instagram Reels, and YouTube?',
    a: 'Choose 9:16 for TikTok, Instagram Reels, and YouTube Shorts; 4:5 for high-engagement Instagram feed posts; 1:1 for square carousels; and 16:9 for standard widescreen YouTube videos.',
  },
  {
    q: 'How can I make AI-generated images look cinematic instead of generic?',
    a: 'Click "Magic Enhance Prompt" in the Image Studio or pair a concrete subject with lighting direction (such as chiaroscuro rim light or golden hour mist), a lens focal length (35mm or 85mm), and surface texture details.',
  },
  {
    q: 'Can I customize individual scenes after loading a Viral Template?',
    a: 'Every loaded template populates editable scene cards. You can regenerate any single frame with a new AI prompt, upload your own photos, tweak durations up to 60 seconds total, and rewrite every caption.',
  },
];

export function SeoGuide() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section
      aria-label="Creator Guide and Frequently Asked Questions"
      className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="space-y-12 rounded-2xl border border-[#1F2937] bg-[#111827]/75 p-6 sm:p-10">
        {/* How-To Guide */}
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            How to Create Viral 60-Second AI Videos & Images for Free
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400">
            Short-form storytelling rewards sharp visual hooks within the first two seconds, steady pacing across scenes, and high-contrast captions that remain legible on mobile screens. Follow this four-step workflow inside VibeCraft AI to go from a rough idea to a finished reel in minutes.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="border-t border-[#1F2937] pt-4">
              <span className="font-mono text-xs font-semibold text-violet-400">01. Concept & Hook</span>
              <h3 className="mt-1.5 font-display text-base font-semibold text-white">
                Generate or Pick a Template
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Start in the AI Image Studio with a vivid focal subject or pick a pre-paced 6-scene structure from Viral Templates to establish a strong opening hook.
              </p>
            </div>

            <div className="border-t border-[#1F2937] pt-4">
              <span className="font-mono text-xs font-semibold text-violet-400">02. Quick Polish</span>
              <h3 className="mt-1.5 font-display text-base font-semibold text-white">
                Grade Color & Add Quotes
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Fine-tune brightness, contrast, saturation, or apply Vintage, Neon, and B&W filters directly on the live HTML5 canvas before downloading PNGs or sending frames to video.
              </p>
            </div>

            <div className="border-t border-[#1F2937] pt-4">
              <span className="font-mono text-xs font-semibold text-violet-400">03. Motion & Captions</span>
              <h3 className="mt-1.5 font-display text-base font-semibold text-white">
                Direct Ken Burns Pacing
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Alternate smooth zoom-in, zoom-out, and lateral pan moves across 6 to 10-second scenes. Pair bold yellow or clean white animated subtitles and upload an MP3/WAV soundtrack.
              </p>
            </div>

            <div className="border-t border-[#1F2937] pt-4">
              <span className="font-mono text-xs font-semibold text-violet-400">04. Local Render</span>
              <h3 className="mt-1.5 font-display text-base font-semibold text-white">
                Export Playable Video
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Click Export Video to capture frames and audio straight from your browser canvas at crisp social resolutions, ready to post on TikTok, Reels, or YouTube.
              </p>
            </div>
          </div>
        </div>

        {/* High-Converting AI Prompt Tips */}
        <div className="border-t border-[#1F2937] pt-10">
          <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
            Tips for Writing High-Converting AI Prompts
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-[#1F2937] bg-[#0B0F19] p-5">
              <h3 className="text-sm font-semibold text-white">
                Lead with Subject + Material Texture
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Replace vague nouns like "cool car" or "ancient statue" with tactile materials such as "weathered Carrara marble bust" or "matte forged carbon hypercar on rain-slicked basalt."
              </p>
            </div>

            <div className="rounded-xl border border-[#1F2937] bg-[#0B0F19] p-5">
              <h3 className="text-sm font-semibold text-white">
                Specify Lighting Direction & Atmosphere
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Lighting separates amateur renders from studio visuals. Add phrases like "chiaroscuro golden rim light," "soft diffused overcast skylight," or "volumetric morning haze."
              </p>
            </div>

            <div className="rounded-xl border border-[#1F2937] bg-[#0B0F19] p-5">
              <h3 className="text-sm font-semibold text-white">
                Anchor Camera Framing & Depth
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Use optical cues like "85mm f/1.8 portrait bokeh" for product and character close-ups, or "35mm wide-angle establishing shot" for architectural and documentary scenes.
              </p>
            </div>

            <div className="rounded-xl border border-[#1F2937] bg-[#0B0F19] p-5">
              <h3 className="text-sm font-semibold text-white">
                Keep Captions Punchy (5–9 Words per Scene)
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                In vertical video, concise single-sentence captions let viewers absorb your visual and read the hook simultaneously without cluttering the focal subject.
              </p>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="border-t border-[#1F2937] pt-10">
          <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
            Frequently Asked Questions
          </h2>
          <div className="mt-6 divide-y divide-[#1F2937] rounded-xl border border-[#1F2937] bg-[#0B0F19]">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white transition-colors hover:text-violet-300"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-violet-400' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm leading-relaxed text-slate-400">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
