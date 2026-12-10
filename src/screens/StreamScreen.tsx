import { Badge } from '../components/ui';
import { Shell, ScreenHeader } from '../components/Shell';

export function StreamScreen() {
  return (
    <Shell>
      <ScreenHeader title="Stream" subtitle="Live football updates" />
      <div className="px-4 pt-4 pb-24">
        <section className="card p-4">
          <Badge>Coming Soon</Badge>
          <p className="mt-3 text-sm text-ink-600 dark:text-ink-300">
            The Stream is not available yet. Check back for updates.
          </p>
        </section>
      </div>
    </Shell>
  );
}
