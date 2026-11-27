interface AdSpaceProps {
  slotLabel: string;
}

export function AdSpace({ slotLabel }: AdSpaceProps) {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
      <aside
        aria-label={slotLabel}
        className="flex min-h-[90px] w-full flex-col items-center justify-center rounded-xl border border-[#1F2937] bg-[#111827]/70 px-4 py-3 text-center"
      >
        <span className="text-[11px] font-medium tracking-wider text-slate-500">
          Advertisement Space
        </span>
        <p className="mt-1 text-xs text-slate-600">
          {slotLabel} · Google AdSense Responsive Display Slot (728×90 / Mobile Adaptive)
        </p>
      </aside>
    </div>
  );
}
