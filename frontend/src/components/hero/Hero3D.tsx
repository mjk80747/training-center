import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import * as THREE from 'three';
import { useDeviceCapability } from '../../lib/useDeviceCapability';

type HeroShape = 'crystal' | 'core' | 'grid';

const shapeOptions: Array<{ value: HeroShape; label: string }> = [
  { value: 'crystal', label: 'Crystal' },
  { value: 'core', label: 'Core' },
  { value: 'grid', label: 'Grid' },
];

function createShapeTargets(positions: Float32Array): Record<HeroShape, Float32Array> {
  const crystal = Float32Array.from(positions);
  const core = new Float32Array(positions.length);
  const grid = new Float32Array(positions.length);

  for (let index = 0; index < positions.length; index += 3) {
    const x = positions[index];
    const y = positions[index + 1];
    const z = positions[index + 2];
    const length = Math.hypot(x, y, z) || 1;
    const maxCoordinate = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) || 1;

    core[index] = (x / length) * 1.35;
    core[index + 1] = (y / length) * 1.35;
    core[index + 2] = (z / length) * 1.35;
    grid[index] = (x / maxCoordinate) * 1.35;
    grid[index + 1] = (y / maxCoordinate) * 1.35;
    grid[index + 2] = (z / maxCoordinate) * 1.35;
  }

  return { crystal, core, grid };
}

function createParticlePositions(count: number): Float32Array {
  const positions = new Float32Array(count * 3);
  for (let index = 0; index < positions.length; index += 3) {
    positions[index] = (Math.random() - 0.5) * 8;
    positions[index + 1] = (Math.random() - 0.5) * 6;
    positions[index + 2] = (Math.random() - 0.5) * 4;
  }
  return positions;
}

export function Hero3D() {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const morphToRef = useRef<(shape: HeroShape) => void>(() => undefined);
  const [webglAvailable, setWebglAvailable] = useState(false);
  const [activeShape, setActiveShape] = useState<HeroShape>('crystal');
  const { isMobile, isLowPower, prefersReducedMotion } = useDeviceCapability();
  const canRenderWebGL = !isMobile && !isLowPower && !prefersReducedMotion;

  useEffect(() => {
    const heroHost = hostRef.current;
    const canvas = canvasRef.current;
    if (heroHost === null || canvas === null || !canRenderWebGL) return undefined;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: false,
        powerPreference: 'low-power',
      });
    } catch (error) {
      console.warn('The 3D hero is unavailable; using the static background.', error);
      return undefined;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = false;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.z = 6.2;

    const crystalGeometry = new THREE.IcosahedronGeometry(1.35, 1);
    const crystalMaterial = new THREE.MeshStandardMaterial({
      color: '#08758d',
      emissive: '#19c9c1',
      emissiveIntensity: 0.7,
      metalness: 0.24,
      roughness: 0.28,
      transparent: true,
      opacity: 0.9,
      wireframe: true,
    });
    const crystal = new THREE.Mesh(crystalGeometry, crystalMaterial);
    const particleGeometry = new THREE.BufferGeometry();
    const particleMaterial = new THREE.PointsMaterial({
      color: '#9af7ee',
      size: 0.025,
      transparent: true,
      opacity: 0.72,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    const group = new THREE.Group();
    group.add(crystal);
    scene.add(group, particles);
    scene.add(new THREE.AmbientLight('#a7e7e5', 1.3));

    const tealLight = new THREE.PointLight('#19c9c1', 18, 12);
    tealLight.position.set(2, 2, 4);
    scene.add(tealLight);

    const basePositions = Float32Array.from(
      crystalGeometry.getAttribute('position').array as Float32Array,
    );
    const positionAttribute = crystalGeometry.getAttribute('position') as THREE.BufferAttribute;
    const shapeTargets = createShapeTargets(basePositions);
    let shapeTween: gsap.core.Tween | undefined;
    let particleCount = 0;
    let pointerX = 0;
    let pointerY = 0;
    let previousFrameTime = 0;
    let heroIsVisible = true;
    let documentIsVisible = !document.hidden;
    let intersectionObserver: IntersectionObserver | undefined;
    const resizeObserver = typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(resize);

    function updateParticles() {
      const nextCount = 750;
      if (nextCount === particleCount) return;
      particleCount = nextCount;
      particleGeometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(createParticlePositions(particleCount), 3),
      );
    }

    function resize() {
      const currentHost = hostRef.current;
      if (!currentHost) return;
      const { width, height } = currentHost.getBoundingClientRect();
      if (!width || !height) return;

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      group.position.x = window.innerWidth < 768 ? 0.4 : Math.min(width * 0.0015, 1.8);
      updateParticles();
    }

    function updatePointer(event: PointerEvent) {
      const currentHost = hostRef.current;
      if (!currentHost) return;
      const bounds = currentHost.getBoundingClientRect();
      if (
        event.clientX < bounds.left
        || event.clientX > bounds.right
        || event.clientY < bounds.top
        || event.clientY > bounds.bottom
        || !bounds.width
        || !bounds.height
      ) {
        pointerX = 0;
        pointerY = 0;
        return;
      }

      pointerX = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
      pointerY = ((event.clientY - bounds.top) / bounds.height) * 2 - 1;
    }

    function resetPointer() {
      pointerX = 0;
      pointerY = 0;
    }

    const renderFrame = (timestamp: number) => {
      const delta = previousFrameTime
        ? Math.min((timestamp - previousFrameTime) / 1000, 0.05)
        : 0;
      previousFrameTime = timestamp;
      const elapsed = timestamp / 1000;
      const easing = Math.min(delta * 1.6, 1);

      group.rotation.x += (
        pointerY * 0.24 + Math.sin(elapsed * 0.38) * 0.06 - group.rotation.x
      ) * easing;
      group.rotation.y += (
        elapsed * 0.12 + pointerX * 0.2 - group.rotation.y
      ) * easing;
      group.rotation.z += (pointerX * 0.12 - group.rotation.z) * easing;
      renderer.render(scene, camera);
    };

    function updateAnimationLoop() {
      if (heroIsVisible && documentIsVisible) {
        previousFrameTime = 0;
        renderer.setAnimationLoop(renderFrame);
      } else {
        renderer.setAnimationLoop(null);
      }
    }

    function updateDocumentVisibility() {
      documentIsVisible = !document.hidden;
      updateAnimationLoop();
    }

    function morphTo(shape: HeroShape) {
      shapeTween?.kill();
      const currentPositions = Float32Array.from(positionAttribute.array as Float32Array);
      const targetPositions = shapeTargets[shape];
      const progress = { value: 0 };

      shapeTween = gsap.to(progress, {
        value: 1,
        duration: 0.9,
        ease: 'power2.inOut',
        onUpdate: () => {
          const positions = positionAttribute.array as Float32Array;
          for (let index = 0; index < positions.length; index += 1) {
            positions[index] = currentPositions[index]
              + (targetPositions[index] - currentPositions[index]) * progress.value;
          }
          positionAttribute.needsUpdate = true;
        },
      });
      setActiveShape(shape);
    }

    morphToRef.current = morphTo;
    resize();
    resizeObserver?.observe(heroHost);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', updatePointer, { passive: true });
    window.addEventListener('pointerup', resetPointer, { passive: true });
    document.addEventListener('visibilitychange', updateDocumentVisibility);

    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(([entry]) => {
        if (!entry) return;
        heroIsVisible = entry.isIntersecting;
        updateAnimationLoop();
      }, { threshold: 0.05 });
      intersectionObserver.observe(heroHost);
    } else {
      updateAnimationLoop();
    }

    setWebglAvailable(true);

    return () => {
      morphToRef.current = () => undefined;
      renderer.setAnimationLoop(null);
      shapeTween?.kill();
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', updatePointer);
      window.removeEventListener('pointerup', resetPointer);
      document.removeEventListener('visibilitychange', updateDocumentVisibility);
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.LineSegments)) return;
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => {
          Object.values(material).forEach((value) => {
            if (value instanceof THREE.Texture) value.dispose();
          });
          material.dispose();
        });
      });
      renderer.dispose();
    };
  }, [canRenderWebGL]);

  return (
    <div className="hero3d-layer" ref={hostRef}>
      <div className="hero3d-fallback" aria-hidden="true" />
      {canRenderWebGL && (
        <canvas
          ref={canvasRef}
          className={`hero3d-canvas${webglAvailable ? ' is-ready' : ''}`}
          aria-hidden="true"
        />
      )}
      {canRenderWebGL && webglAvailable && (
        <div className="hero3d-controls" role="group" aria-label="Hero crystal shape">
          {shapeOptions.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={activeShape === value}
              onClick={() => morphToRef.current(value)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
