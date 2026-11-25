import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import * as THREE from 'three';
import { useReducedMotion } from 'framer-motion';

export function HeroScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    if (typeof window.WebGLRenderingContext === 'undefined' && typeof window.WebGL2RenderingContext === 'undefined') return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch (error) {
      console.warn('The decorative hero scene could not initialize WebGL.', error);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.z = 8;

    const group = new THREE.Group();
    scene.add(group);
    scene.add(new THREE.AmbientLight(0xffffff, 1.7));

    const keyLight = new THREE.PointLight('#54d6d2', 42);
    keyLight.position.set(3, 3, 5);
    scene.add(keyLight);

    const coreGeometry = new THREE.IcosahedronGeometry(1.25, 1);
    const coreMaterial = new THREE.MeshStandardMaterial({
      color: '#0d7181',
      metalness: 0.52,
      roughness: 0.24,
      flatShading: true,
    });
    group.add(new THREE.Mesh(coreGeometry, coreMaterial));

    const wireGeometry = new THREE.EdgesGeometry(coreGeometry);
    const wireMaterial = new THREE.LineBasicMaterial({ color: '#e8bd68', transparent: true, opacity: 0.78 });
    group.add(new THREE.LineSegments(wireGeometry, wireMaterial));

    const orbitMaterial = new THREE.MeshBasicMaterial({ color: '#34c6c1', transparent: true, opacity: 0.72 });
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.012, 8, 120), orbitMaterial);
    orbit.rotation.set(0.8, 0.2, -0.5);
    group.add(orbit);

    const secondOrbit = new THREE.Mesh(
      new THREE.TorusGeometry(1.72, 0.008, 8, 100),
      new THREE.MeshBasicMaterial({ color: '#e8bd68', transparent: true, opacity: 0.62 }),
    );
    secondOrbit.rotation.set(-0.4, 0.8, 0.3);
    group.add(secondOrbit);

    const particlePositions = new Float32Array(150 * 3);
    for (let index = 0; index < particlePositions.length; index += 3) {
      particlePositions[index] = (Math.random() - 0.5) * 7;
      particlePositions[index + 1] = (Math.random() - 0.5) * 7;
      particlePositions[index + 2] = (Math.random() - 0.5) * 3;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(particlePositions, 3));
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({ color: '#a2e8e4', size: 0.025, transparent: true, opacity: 0.62 }),
    );
    scene.add(particles);

    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };

    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    if (resizeObserver) resizeObserver.observe(host);
    else window.addEventListener('resize', resize);
    resize();

    const rotation = gsap.to(group.rotation, {
      y: Math.PI * 2,
      duration: 32,
      ease: 'none',
      repeat: -1,
      paused: Boolean(reduceMotion),
    });
    const tilt = gsap.to(group.rotation, {
      x: 0.16,
      duration: 5,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      paused: Boolean(reduceMotion),
    });
    const render = () => renderer.render(scene, camera);
    if (!reduceMotion) gsap.ticker.add(render);

    return () => {
      gsap.ticker.remove(render);
      rotation.kill();
      tilt.kill();
      resizeObserver?.disconnect();
      if (!resizeObserver) window.removeEventListener('resize', resize);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.LineSegments) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
    };
  }, [reduceMotion]);

  return <canvas ref={canvasRef} className="hero-scene-canvas" aria-hidden="true" />;
}
