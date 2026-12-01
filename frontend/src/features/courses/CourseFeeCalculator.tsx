import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { Calculator } from 'lucide-react';
import { useDeviceCapability } from '../../lib/useDeviceCapability';
import type { CourseItem } from './types';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

type CourseFeeCalculatorProps = {
  courses: CourseItem[];
};

export function CourseFeeCalculator({ courses }: CourseFeeCalculatorProps) {
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [installments, setInstallments] = useState(1);
  const sectionRef = useRef<HTMLElement>(null);
  const feeOutputRef = useRef<HTMLSpanElement>(null);
  const installmentOutputRef = useRef<HTMLSpanElement>(null);
  const animatedValues = useRef({ fee: 0, installment: 0 });
  const { isMobile, isLowPower, prefersReducedMotion } = useDeviceCapability();
  const reducedMotion = isLowPower || prefersReducedMotion;
  const selectedCourse = courses.find((course) => course.id === selectedCourseId) ?? courses[0];
  const courseFee = selectedCourse ? Number(selectedCourse.fee) : Number.NaN;
  const hasValidFee = Number.isFinite(courseFee) && courseFee >= 0;
  const estimatedInstallment = hasValidFee ? courseFee / installments : Number.NaN;

  useGSAP(() => {
    const feeOutput = feeOutputRef.current;
    const installmentOutput = installmentOutputRef.current;
    if (!feeOutput || !installmentOutput) return;

    if (!hasValidFee) {
      feeOutput.textContent = 'Unavailable';
      installmentOutput.textContent = 'Unavailable';
      return;
    }

    const updateOutputs = () => {
      feeOutput.textContent = currencyFormatter.format(animatedValues.current.fee);
      installmentOutput.textContent = currencyFormatter.format(animatedValues.current.installment);
    };

    if (reducedMotion) {
      animatedValues.current.fee = courseFee;
      animatedValues.current.installment = estimatedInstallment;
      updateOutputs();
      return;
    }

    const tween = gsap.to(animatedValues.current, {
      fee: courseFee,
      installment: estimatedInstallment,
      duration: isMobile ? 0.16 : 0.32,
      ease: 'power1.out',
      onUpdate: updateOutputs,
    });

    return () => tween.kill();
  }, {
    scope: sectionRef,
    dependencies: [selectedCourse?.id, courseFee, installments, hasValidFee, isMobile, reducedMotion],
  });

  if (!courses.length) return null;

  return (
    <section ref={sectionRef} className="course-fee-calculator" aria-labelledby="course-fee-calculator-title">
      <div className="course-fee-calculator-heading">
        <span className="course-fee-calculator-icon" aria-hidden="true"><Calculator size={19} /></span>
        <div>
          <p className="page-eyebrow">Plan your budget</p>
          <h2 id="course-fee-calculator-title">Course fee &amp; instalment estimate</h2>
          <p>Explore an estimated monthly amount using the current course fee.</p>
        </div>
      </div>

      <div className="course-fee-calculator-controls">
        <label className="course-fee-course-select">
          <span>Choose a course</span>
          <select
            value={selectedCourse?.id ?? ''}
            onChange={(event) => setSelectedCourseId(Number(event.target.value))}
          >
            {courses.map((course) => (
              <option key={course.id} value={course.id}>{course.name}</option>
            ))}
          </select>
        </label>

        <label className="course-fee-installment-select">
          <span className="course-fee-installment-label">
            Instalment period <strong>{installments} {installments === 1 ? 'month' : 'months'}</strong>
          </span>
          <input
            type="range"
            min="1"
            max="6"
            step="1"
            value={installments}
            aria-label="Instalment period in months"
            onChange={(event) => setInstallments(Number(event.target.value))}
          />
          <span className="course-fee-range-labels" aria-hidden="true"><span>1 month</span><span>6 months</span></span>
        </label>
      </div>

      <div className="course-fee-calculator-results" aria-live="off">
        <div>
          <span>Course fee</span>
          <strong ref={feeOutputRef}>{hasValidFee ? currencyFormatter.format(courseFee) : 'Unavailable'}</strong>
        </div>
        <div className="course-fee-estimate">
          <span>Estimated per month</span>
          <strong ref={installmentOutputRef}>
            {hasValidFee ? currencyFormatter.format(estimatedInstallment) : 'Unavailable'}
          </strong>
        </div>
      </div>
      <p className="course-fee-disclaimer">
        Estimate only: course fee divided evenly across the selected months. Any final terms or additional charges are confirmed by admissions.
      </p>
    </section>
  );
}
