import { Link } from 'react-router-dom';
import { LeafMascotSvg } from '../../illustrations/BotanicalArt';

export function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
      <LeafMascotSvg mood="curious" className="w-24 h-24 mx-auto" />
      <h1 className="font-serif-editorial text-5xl font-semibold">404 — Page Not Found</h1>
      <p className="text-sm text-[var(--vf-muted)]">
        The page you are looking for could not be found.
      </p>
      <Link
        to="/"
        className="inline-block rounded-full bg-[#12382A] text-[#F7F4EB] px-6 py-3 text-sm font-semibold"
      >
        Return Home
      </Link>
    </div>
  );
}
