import { Check } from 'lucide-react';

export function Logo({ withText = false }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="flex size-8 items-center justify-center rounded-lg bg-brand-500 text-white">
        <Check className="size-5" strokeWidth={3} />
      </span>
      {withText && <span className="text-xl font-bold tracking-tight">Tasko</span>}
    </span>
  );
}
