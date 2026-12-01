import { useId, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useDeviceCapability } from '../../lib/useDeviceCapability';

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  gsap.registerPlugin(ScrollTrigger);
}

const roadmapStages = [
  { title: 'Beginner', description: 'Build your foundations', x: 40, y: 95 },
  { title: 'Projects', description: 'Practise with real work', x: 280, y: 74 },
  { title: 'Portfolio', description: 'Showcase what you build', x: 520, y: 74 },
  { title: 'Interview ready', description: 'Prepare for your next step', x: 760, y: 95 },
];

type LearningRoadmapProps = {
  category: string;
};

export function LearningRoadmap({ category }: LearningRoadmapProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const markerRefs = useRef<(SVGCircleElement | null)[]>([]);
  const titleId = useId();
  const { isMobile, isLowPower, prefersReducedMotion } = useDeviceCapability();
  const reducedMotion = isMobile || isLowPower || prefersReducedMotion;

  useGSAP(() => {
    const path = pathRef.current;
    const markers = markerRefs.current.filter((marker): marker is SVGCircleElement => marker !== null);
    const section = sectionRef.current;
    if (!path || !section) return;

    const pathLength = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 1;
    gsap.set(path, { strokeDasharray: pathLength, strokeDashoffset: reducedMotion ? 0 : pathLength });
    gsap.set(markers, {
      autoAlpha: reducedMotion ? 1 : 0,
      scale: reducedMotion ? 1 : 0.75,
      transformOrigin: 'center',
    });

    if (reducedMotion) return;

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 82%',
        once: true,
      },
    });

    timeline.to(path, { strokeDashoffset: 0, duration: 1.15, ease: 'none' });
    timeline.to(
      markers,
      { autoAlpha: 1, scale: 1, duration: 0.24, ease: 'power1.out', stagger: 0.13 },
      '-=0.35',
    );

    return () => {
      timeline.scrollTrigger?.kill();
      timeline.kill();
    };
  }, {
    scope: sectionRef,
    dependencies: [category, isMobile, isLowPower, reducedMotion],
    revertOnUpdate: true,
  });

  return (
    <section
      ref={sectionRef}
      className="course-learning-roadmap"
      aria-labelledby={titleId}
      data-testid="course-learning-roadmap"
    >
      <div className="course-learning-roadmap-heading">
        <div>
          <p className="page-eyebrow">Learning roadmap</p>
          <h2 id={titleId}>{category === 'All' ? 'A path through every course' : `${category} learning path`}</h2>
        </div>
        <p>Move from core concepts to a portfolio and interview preparation.</p>
      </div>

      <svg
        className="course-learning-roadmap-svg"
        viewBox="0 0 800 150"
        role="img"
        aria-label={`${category} learning roadmap: Beginner, Projects, Portfolio, Interview ready`}
        preserveAspectRatio="none"
      >
        <path className="course-learning-roadmap-track" d="M 40 95 C 145 20, 198 30, 280 74 S 440 118, 520 74 S 675 20, 760 95" />
        <path
          ref={pathRef}
          className="course-learning-roadmap-progress"
          d="M 40 95 C 145 20, 198 30, 280 74 S 440 118, 520 74 S 675 20, 760 95"
          aria-hidden="true"
        />
        {roadmapStages.map((stage, index) => (
          <circle
            key={stage.title}
            ref={(element) => { markerRefs.current[index] = element; }}
            className="course-learning-roadmap-marker"
            cx={stage.x}
            cy={stage.y}
            r="8"
            aria-hidden="true"
          />
        ))}
      </svg>

      <ol className="course-learning-roadmap-stages">
        {roadmapStages.map(({ title, description }) => (
          <li key={title}>
            <strong>{title}</strong>
            <span>{description}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
