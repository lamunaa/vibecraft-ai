import { CheckCircle2, Mail } from 'lucide-react';
import React, { useState } from 'react';
import { LegalSection } from '../types/studio';

interface LegalPagesProps {
  activeSection: LegalSection;
  onSelectSection: (section: LegalSection) => void;
}

const SECTION_TABS: Array<{ id: LegalSection; label: string }> = [
  { id: 'about', label: 'About Us' },
  { id: 'contact', label: 'Contact Us' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms of Service' },
];

export function LegalPages({ activeSection, onSelectSection }: LegalPagesProps) {
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) return;
    setSubmitted(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  return (
    <section aria-label="About and Legal Information" className="mx-auto max-w-[1040px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Sub-navigation tabs */}
      <div className="mb-8 flex flex-wrap items-center gap-1.5 rounded-lg border border-[#1F2937] bg-[#111827] p-1.5 w-fit">
        {SECTION_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelectSection(tab.id)}
            className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              activeSection === tab.id
                ? 'bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <article className="rounded-2xl border border-[#1F2937] bg-[#111827] p-6 sm:p-10">
        {activeSection === 'about' && (
          <div className="space-y-5">
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              About VibeCraft AI
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              VibeCraft AI is a free, browser-first creative suite built for independent content creators, social media storytellers, marketers, and educators. Our mission is to make studio-grade AI image generation, photo grading, and 60-second short-form video creation accessible to anyone without expensive subscriptions or complex desktop software.
            </p>
            <h2 className="pt-2 font-display text-lg font-semibold text-white">
              100% Client-Side Creative Engine
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">
              Unlike traditional cloud video editors that queue your footage on remote render farms, VibeCraft AI runs image filtering, Ken Burns motion interpolation, animated caption rendering, audio mixing, and video encoding directly inside your web browser using modern HTML5 Canvas, Web Audio, and MediaRecorder standards.
            </p>
            <h2 className="pt-2 font-display text-lg font-semibold text-white">
              Built for Speed, Privacy, and Creators
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">
              Whether you are crafting a 9:16 TikTok Stoic reel, a 16:9 faceless history documentary, or a crisp 4:5 product visual, every tool in VibeCraft AI is engineered to help you iterate rapidly, stay in creative flow, and download clean, watermark-free media ready for publishing.
            </p>
          </div>
        )}

        {activeSection === 'contact' && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Contact Us
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Have feedback on a template, partnership inquiry, or technical question? Send us a note below or reach our editorial team directly.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-[#1F2937] bg-[#0B0F19] p-4 text-sm text-slate-300">
              <Mail className="h-5 w-5 text-violet-400 shrink-0" />
              <div>
                <span className="font-medium text-white">Direct Support Email:</span>{' '}
                <span className="font-mono text-slate-300">support@vibecraft.ai</span>
              </div>
            </div>

            {submitted ? (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-400" />
                <h2 className="mt-3 font-display text-lg font-semibold text-white">
                  Message Received
                </h2>
                <p className="mt-1.5 text-sm text-slate-300">
                  Thank you for contacting VibeCraft AI. Our team reviews creator feedback within 1–2 business days.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-4 rounded-lg border border-[#1F2937] bg-[#0B0F19] px-4 py-2 text-xs font-semibold text-white hover:border-violet-500"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-medium text-slate-300">
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="mt-1.5 w-full rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-medium text-slate-300">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-message" className="block text-xs font-medium text-slate-300">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Share your feedback, bug report, or template suggestion..."
                    className="mt-1.5 w-full rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        )}

        {activeSection === 'privacy' && (
          <div className="space-y-5">
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Privacy Policy
            </h1>
            <p className="text-xs font-mono text-slate-400">
              Last Updated: November 2026
            </p>
            <p className="text-sm leading-relaxed text-slate-300">
              At VibeCraft AI, protecting visitor privacy is foundational to how our studio operates. This Privacy Policy explains what information is processed when you use our website, how client-side media processing works, and how advertising partners such as Google AdSense use cookies.
            </p>

            <h2 className="pt-2 font-display text-lg font-semibold text-white">
              1. Local Browser Media Processing
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">
              Photos, audio files (MP3/WAV), photo filter edits, text overlays, and exported videos are processed locally on your device using HTML5 Canvas and MediaRecorder APIs. VibeCraft AI does not upload or store your personal images, uploaded music tracks, or rendered video files on our servers.
            </p>

            <h2 className="pt-2 font-display text-lg font-semibold text-white">
              2. AI Image Generation Requests
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">
              When you generate an image from a text prompt in the AI Image Studio or Video Maker, your prompt text and selected dimensions are sent directly from your browser to the public Pollinations.ai image generation endpoint to render the visual. Please avoid entering sensitive personal data or confidential identifiers inside image prompts.
            </p>

            <h2 className="pt-2 font-display text-lg font-semibold text-white">
              3. Google AdSense & Advertising Cookies
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">
              To keep VibeCraft AI free for all creators, we display third-party advertisements through Google AdSense. Third-party vendors, including Google, use cookies (such as the DoubleClick DART cookie) to serve ads based on a user’s prior visits to this website or other websites across the Internet.
            </p>
            <p className="text-sm leading-relaxed text-slate-400">
              Google’s use of advertising cookies enables it and its partners to serve relevant advertisements to users based on their visit to VibeCraft AI and other sites. Users may opt out of personalized advertising at any time by visiting{' '}
              <a
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="text-violet-400 underline hover:text-violet-300"
              >
                Google Ads Settings
              </a>{' '}
              or by managing third-party vendor cookies via{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-violet-400 underline hover:text-violet-300"
              >
                aboutads.info
              </a>
              .
            </p>

            <h2 className="pt-2 font-display text-lg font-semibold text-white">
              4. Log Files & Essential Analytics
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">
              Like standard web platforms, basic non-personally-identifying technical metadata (such as browser type, viewport size, and referral timestamp) may be logged transiently to maintain uptime and prevent abuse. We do not sell personal user data to third parties.
            </p>
          </div>
        )}

        {activeSection === 'terms' && (
          <div className="space-y-5">
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Terms of Service
            </h1>
            <p className="text-xs font-mono text-slate-400">
              Effective Date: November 2026
            </p>
            <p className="text-sm leading-relaxed text-slate-300">
              By accessing or using VibeCraft AI, you agree to comply with these Terms of Service and all applicable local and international laws.
            </p>

            <h2 className="pt-2 font-display text-lg font-semibold text-white">
              1. Acceptable Creative Use
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">
              You may use VibeCraft AI for personal, educational, and commercial creative projects. You agree not to use the image generator or video editor to create unlawful, defamatory, deceptive, hateful, or copyright-infringing content, or to impersonate individuals without authorization.
            </p>

            <h2 className="pt-2 font-display text-lg font-semibold text-white">
              2. Intellectual Property & User Assets
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">
              You retain full responsibility and rights to any original photos, captions, and audio tracks you upload into the browser studio. You are solely responsible for ensuring you hold appropriate licenses for any background music or third-party media incorporated into exported videos.
            </p>

            <h2 className="pt-2 font-display text-lg font-semibold text-white">
              3. Service Availability & Disclaimer
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">
              VibeCraft AI is provided on an "as-is" and "as-available" basis without warranties of any kind. Because AI image generation relies on third-party public endpoints and video encoding relies on your browser’s MediaRecorder implementation, rendering speed and format compatibility may vary by device and browser version.
            </p>

            <h2 className="pt-2 font-display text-lg font-semibold text-white">
              4. Changes to Terms
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">
              We may update these Terms of Service periodically to reflect studio improvements or legal requirements. Continued use of VibeCraft AI after updates take effect constitutes acceptance of the revised terms.
            </p>
          </div>
        )}
      </article>
    </section>
  );
}
