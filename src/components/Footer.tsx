import { AppTab, LegalSection } from '../types/studio';

interface FooterProps {
  onNavigateTab: (tab: AppTab) => void;
  onNavigateLegal: (section: LegalSection) => void;
}

export function Footer({ onNavigateTab, onNavigateLegal }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-[#1F2937] bg-[#0B0F19]">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <button
              type="button"
              onClick={() => {
                onNavigateTab('image');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-white whitespace-nowrap"
            >
              <img
                src="/logo.svg"
                alt=""
                width={28}
                height={28}
                className="h-7 w-7 rounded-lg shrink-0"
              />
              <span>
                VibeCraft{' '}
                <span className="bg-gradient-to-r from-[#7C3AED] to-[#2563EB] bg-clip-text text-transparent">
                  AI
                </span>
              </span>
            </button>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
              Free client-side AI image creation, instant photo editing, and 60-second viral video rendering directly in your browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-400">
            <button
              type="button"
              onClick={() => onNavigateLegal('about')}
              className="transition-colors hover:text-white whitespace-nowrap"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => onNavigateLegal('contact')}
              className="transition-colors hover:text-white whitespace-nowrap"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => onNavigateLegal('privacy')}
              className="transition-colors hover:text-white whitespace-nowrap"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onNavigateLegal('terms')}
              className="transition-colors hover:text-white whitespace-nowrap"
            >
              Terms of Service
            </button>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-[#1F2937] pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} VibeCraft AI. All media rendering runs locally in your browser.</p>
          <p>Zero account required · Free creative studio</p>
        </div>
      </div>
    </footer>
  );
}
