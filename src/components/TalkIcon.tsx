import { Check, Phone } from 'lucide-react';
import { TALK, type Talk } from '@/lib/talk';

/** Red phone = not talked yet, hourglass = waiting for an answer, check = done. */
export default function TalkIcon({ talk }: { talk: Talk }) {
  const tint = talk === 'none' ? 'bg-red/12 text-red' : talk === 'done' ? 'bg-green/12 text-green' : 'bg-orange/12';
  return (
    <span role="img" aria-label={TALK[talk]} title={TALK[talk]} className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${tint}`}>
      {talk === 'none' ? <Phone className="w-4 h-4 fill-current" /> : talk === 'done' ? <Check className="w-4 h-4" strokeWidth={3} /> : <span className="text-base leading-none">⏳</span>}
    </span>
  );
}
