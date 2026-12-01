import { useMemo, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { StaggerGroup } from '../../components/animations/StaggerGroup';
import { useDeviceCapability } from '../../lib/useDeviceCapability';
import type { CourseItem } from './types';
import { CourseCard } from './CourseCard';
import { CourseFeeCalculator } from './CourseFeeCalculator';
import { LearningRoadmap } from './LearningRoadmap';

type CourseCategory = 'All' | 'Full Stack' | 'Core' | 'Data' | 'Front-End';

const categories: CourseCategory[] = ['All', 'Full Stack', 'Core', 'Data', 'Front-End'];
const categoryByCourseCode: Record<string, Exclude<CourseCategory, 'All'>> = {
  PFS: 'Full Stack',
  JFS: 'Full Stack',
  PYCORE: 'Core',
  JCORE: 'Core',
  DA: 'Data',
  FED: 'Front-End',
};

type CourseCatalogGridProps = {
  courses: CourseItem[];
};

export function CourseCatalogGrid({ courses }: CourseCatalogGridProps) {
  const [activeCategory, setActiveCategory] = useState<CourseCategory>('All');
  const [isFiltering, setIsFiltering] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const isFilteringRef = useRef(false);
  const { isMobile, isLowPower, prefersReducedMotion } = useDeviceCapability();
  const reducedMotion = isMobile || isLowPower || prefersReducedMotion;
  const { contextSafe } = useGSAP({ scope: gridRef });

  const visibleCourses = useMemo(
    () => activeCategory === 'All'
      ? courses
      : courses.filter((course) => categoryByCourseCode[course.code] === activeCategory),
    [activeCategory, courses],
  );

  const selectCategory = contextSafe((category: CourseCategory) => {
    if (category === activeCategory || isFilteringRef.current) return;
    const cards = Array.from(
      gridRef.current?.querySelectorAll<HTMLElement>('.syllabus-course-card') ?? [],
    );

    if (reducedMotion || cards.length === 0) {
      setActiveCategory(category);
      return;
    }

    isFilteringRef.current = true;
    setIsFiltering(true);
    gsap.to(cards, {
      opacity: 0,
      y: 10,
      duration: 0.2,
      stagger: 0.025,
      ease: 'power1.in',
      onComplete: () => {
        setActiveCategory(category);
        setIsFiltering(false);
        isFilteringRef.current = false;
      },
    });
  });

  return (
    <div ref={gridRef} className="course-catalog-grid-wrap" aria-busy={isFiltering}>
      <details className="mobile-filter-panel" open>
        <summary>Course filters</summary>
        <div className="mobile-filter-content">
          <div className="course-category-filters" role="group" aria-label="Filter courses">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={activeCategory === category}
            onClick={() => selectCategory(category)}
          >
            {category}
          </button>
        ))}
          </div>
        </div>
      </details>
      <LearningRoadmap category={activeCategory} />
      <StaggerGroup className="syllabus-course-grid">
        {visibleCourses.map((course) => <CourseCard key={course.id} course={course} />)}
      </StaggerGroup>
      <CourseFeeCalculator courses={courses} />
    </div>
  );
}
