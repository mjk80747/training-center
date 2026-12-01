import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Reveal } from '../../components/animations/Reveal';
import { StaggerGroup } from '../../components/animations/StaggerGroup';
import { useDeviceCapability } from '../../lib/useDeviceCapability';
import { classSessionSteps } from './PracticeSessionCard';

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  gsap.registerPlugin(ScrollTrigger);
}

export function LearningMethodSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const splitBarRef = useRef<HTMLDivElement>(null);
  const theoryRef = useRef<HTMLSpanElement>(null);
  const practicalRef = useRef<HTMLSpanElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const timelineRailRef = useRef<HTMLDivElement>(null);
  const timelineFillRef = useRef<HTMLSpanElement>(null);
  const { isMobile, isLowPower, prefersReducedMotion } = useDeviceCapability();

  useGSAP(() => {
    const section = sectionRef.current;
    const splitBar = splitBarRef.current;
    const theory = theoryRef.current;
    const practical = practicalRef.current;
    const timeline = timelineRef.current;
    const rail = timelineRailRef.current;
    const fill = timelineFillRef.current;
    if (!section || !splitBar || !theory || !practical || !timeline || !rail || !fill) return;

    const media = gsap.matchMedia(section);
    const refreshFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh());

    if (isMobile || isLowPower || prefersReducedMotion) {
      gsap.set([theory, practical], { scaleX: 1 });
      gsap.set(fill, { scaleY: 1 });
      return () => {
        window.cancelAnimationFrame(refreshFrame);
        media.revert();
      };
    }

    media.add('(min-width: 768px) and (pointer: fine)', () => {
      gsap.fromTo(
        theory,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: { trigger: splitBar, start: 'top 82%', once: true },
        },
      );
      gsap.fromTo(
        practical,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.7,
          delay: 0.08,
          ease: 'power2.out',
          scrollTrigger: { trigger: splitBar, start: 'top 82%', once: true },
        },
      );
      gsap.fromTo(
        fill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timeline,
            start: 'top 62%',
            end: 'bottom 58%',
            scrub: true,
            pin: rail,
            pinSpacing: false,
          },
        },
      );
    });

    return () => {
      window.cancelAnimationFrame(refreshFrame);
      media.revert();
      ScrollTrigger.refresh();
    };
  }, {
    scope: sectionRef,
    dependencies: [isMobile, isLowPower, prefersReducedMotion],
    revertOnUpdate: true,
  });

  return (
    <section
      ref={sectionRef}
      className="learning-method-section"
      aria-labelledby="learning-method-title"
    >
      <Reveal className="learning-method-heading">
        <p className="page-eyebrow">Learning Method</p>
        <h2 id="learning-method-title">Theory, practice, and a clear class rhythm</h2>
        <p>
          Every two-hour class balances a focused explanation with guided practice and time to get feedback.
        </p>
      </Reveal>

      <div className="learning-method-ratio">
        <div className="learning-method-ratio-labels">
          <strong>30% Theory</strong>
          <strong>70% Practical</strong>
        </div>
        <div
          ref={splitBarRef}
          className="learning-method-split-bar"
          role="img"
          aria-label="Learning balance: 30 percent theory and 70 percent practical"
        >
          <span ref={theoryRef} className="learning-method-theory-segment" />
          <span ref={practicalRef} className="learning-method-practical-segment" />
        </div>
        <StaggerGroup className="learning-method-legend" role="list" aria-label="Learning method details">
          <span role="listitem">Concepts first</span>
          <span role="listitem">Hands-on practice</span>
        </StaggerGroup>
      </div>

      <div className="learning-method-timeline" ref={timelineRef} role="list" aria-label="Two-hour class timeline">
        <div className="learning-method-timeline-rail" ref={timelineRailRef} aria-hidden="true">
          <span ref={timelineFillRef} />
        </div>
        <div className="learning-method-timeline-steps">
          {classSessionSteps.map(({ title, duration, icon: Icon }, index) => (
            <Reveal
              key={title}
              className="learning-method-step"
              role="listitem"
              delay={index * 0.03}
              distance={18}
              start="top 82%"
            >
              <span className="learning-method-step-marker" aria-hidden="true">
                <Icon size={16} />
              </span>
              <div className="learning-method-step-copy">
                <span className="learning-method-step-number">{String(index + 1).padStart(2, '0')}</span>
                <h3>{title}</h3>
              </div>
              <span className="learning-method-step-duration">{duration}</span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
