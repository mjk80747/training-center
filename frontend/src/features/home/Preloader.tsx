import { useEffect, useState } from 'react';
import { BrandLogo } from '../../components/BrandLogo';
import { instituteName } from '../../lib/config';
import { prefersReducedMotion } from '../../lib/reducedMotion';
import { useDeviceCapability } from '../../lib/useDeviceCapability';

const preloaderSessionKey = 'ksr-public-preloader-seen';
const preloaderDuration = 1800;
const exitDuration = 380;
let playedInCurrentPage = false;

type PreloaderPhase = 'loading' | 'exiting' | 'hidden';

function shouldShowPreloader(): boolean {
  if (prefersReducedMotion() || playedInCurrentPage) return false;

  try {
    return window.sessionStorage.getItem(preloaderSessionKey) !== 'true';
  } catch (error) {
    console.warn('Could not read the public preloader session state.', error);
    return false;
  }
}

function markPreloaderAsSeen(): void {
  playedInCurrentPage = true;
  try {
    window.sessionStorage.setItem(preloaderSessionKey, 'true');
  } catch (error) {
    console.warn('Could not save the public preloader session state.', error);
  }
}

type PreloaderProps = {
  onComplete?: () => void;
};

export function Preloader({ onComplete }: PreloaderProps) {
  const { isMobile, prefersReducedMotion: reducedMotion } = useDeviceCapability();
  const [phase, setPhase] = useState<PreloaderPhase>(() => (
    shouldShowPreloader() && !isMobile ? 'loading' : 'hidden'
  ));
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (phase === 'hidden') onComplete?.();
  }, [onComplete, phase]);

  useEffect(() => {
    if (phase !== 'loading') return undefined;
    if (isMobile || reducedMotion) {
      setPhase('hidden');
      return undefined;
    }

    markPreloaderAsSeen();
    let animationFrame = 0;
    let startedAt: number | undefined;

    const updateProgress = (timestamp: number) => {
      startedAt ??= timestamp;
      const nextProgress = Math.min(100, Math.floor(((timestamp - startedAt) / preloaderDuration) * 100));
      setProgress(nextProgress);

      if (nextProgress === 100) {
        setPhase('exiting');
        return;
      }

      animationFrame = window.requestAnimationFrame(updateProgress);
    };

    animationFrame = window.requestAnimationFrame(updateProgress);
    return () => window.cancelAnimationFrame(animationFrame);
  }, [phase, isMobile, reducedMotion]);

  useEffect(() => {
    if (phase !== 'exiting') return undefined;
    const timeout = window.setTimeout(() => setPhase('hidden'), exitDuration);
    return () => window.clearTimeout(timeout);
  }, [phase]);

  if (phase === 'hidden') return null;

  return (
    <div
      className={`ksr-preloader${phase === 'exiting' ? ' is-exiting' : ''}`}
      role="status"
      aria-label={`Loading ${instituteName}`}
      aria-live="polite"
    >
      <div className="ksr-preloader-content">
        <BrandLogo alt={instituteName} className="ksr-preloader-brand" />
        <p className="ksr-preloader-caption">Preparing your learning experience</p>
        <div className="ksr-preloader-scan-track" aria-hidden="true">
          <span className="ksr-preloader-scan-line" />
        </div>
        <div className="ksr-preloader-progress-row">
          <span className="ksr-preloader-progress-count">{progress}%</span>
          <div
            className="ksr-preloader-progress-track"
            role="progressbar"
            aria-label="Loading progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <span style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
