import { CalendarDays, Clock3, GraduationCap, LibraryBig } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { CountUp } from '../../components/animations/CountUp';
import { StaggerGroup } from '../../components/animations/StaggerGroup';
import { siteStats, type SiteStat } from '../../lib/siteStats';

const statIcons: Record<SiteStat['icon'], LucideIcon> = {
  courses: LibraryBig,
  'learning-balance': GraduationCap,
  classes: Clock3,
  duration: CalendarDays,
};

function StatValue({ stat }: { stat: SiteStat }) {
  if (stat.kind === 'comparison') {
    return (
      <div className="home-stat-comparison">
        {stat.values.map((item) => (
          <div className="home-stat-comparison-item" key={item.label}>
            <p className="home-stat-value">
              <CountUp from={0} to={item.value} suffix="%" />
            </p>
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    );
  }

  if (stat.kind === 'range') {
    return (
      <p className="home-stat-value">
        <CountUp from={0} to={stat.min} />
        <span aria-hidden="true">–</span>
        <CountUp from={0} to={stat.max} />
        <span className="home-stat-unit"> {stat.unit}</span>
      </p>
    );
  }

  return (
    <p className="home-stat-value">
      <CountUp from={0} to={stat.value} suffix={stat.suffix} />
    </p>
  );
}

export function StatsSection() {
  return (
    <section id="stats" aria-label="Course and learning facts" data-home-reveal>
      <StaggerGroup className="home-stats grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {siteStats.map((stat) => {
          const Icon = statIcons[stat.icon];
          return (
            <article className="home-stat-card" data-testid={`site-stat-${stat.id}`} key={stat.id}>
              <div className="home-stat-icon" aria-hidden="true">
                <Icon size={20} />
              </div>
              <div className="home-stat-content">
                <StatValue stat={stat} />
                <p className="home-stat-label">{stat.label}</p>
              </div>
            </article>
          );
        })}
      </StaggerGroup>
    </section>
  );
}
