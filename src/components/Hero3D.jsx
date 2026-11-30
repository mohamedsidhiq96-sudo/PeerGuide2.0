import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const Hero3D = () => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (!canvasRef.current || prefersReducedMotion) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;

    // Scene setup
    const scene = new THREE.Scene();

    // Camera
    const aspect = container.clientWidth / container.clientHeight;
    const camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 100);
    camera.position.set(0, 0, 5);

    // Renderer with alpha for CSS background
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    // Create floating geometric shapes
    const shapes = [];
    const shapeCount = 15;

    const geometries = [
      new THREE.IcosahedronGeometry(0.3, 0),
      new THREE.OctahedronGeometry(0.25, 0),
      new THREE.TetrahedronGeometry(0.28, 0),
      new THREE.DodecahedronGeometry(0.22, 0),
      new THREE.BoxGeometry(0.3, 0.3, 0.3),
    ];

    const materials = [
      new THREE.MeshPhysicalMaterial({
        color: 0x0D9488,
        metalness: 0.1,
        roughness: 0.4,
        transparent: true,
        opacity: 0.15,
        transmission: 0.3,
        clearcoat: 0.5,
        clearcoatRoughness: 0.1,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xD97706,
        metalness: 0.2,
        roughness: 0.5,
        transparent: true,
        opacity: 0.12,
        transmission: 0.2,
        clearcoat: 0.3,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xEC513B,
        metalness: 0.1,
        roughness: 0.6,
        transparent: true,
        opacity: 0.1,
        transmission: 0.15,
      }),
      new THREE.MeshStandardMaterial({
        color: 0x14B8A6,
        transparent: true,
        opacity: 0.08,
        wireframe: true,
      }),
      new THREE.MeshStandardMaterial({
        color: 0xF59E0B,
        transparent: true,
        opacity: 0.08,
        wireframe: true,
      }),
    ];

    for (let i = 0; i < shapeCount; i++) {
      const geometry = geometries[Math.floor(Math.random() * geometries.length)];
      const material = materials[Math.floor(Math.random() * materials.length)].clone();

      const mesh = new THREE.Mesh(geometry, material);

      // Position in a sphere around center
      const radius = 2.5 + Math.random() * 1.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      mesh.position.set(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi)
      );

      mesh.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );

      mesh.scale.setScalar(0.5 + Math.random() * 0.8);

      // Store original position and animation params
      mesh.userData = {
        originalPosition: mesh.position.clone(),
        radius,
        theta,
        phi,
        rotationSpeed: {
          x: (Math.random() - 0.5) * 0.001,
          y: (Math.random() - 0.5) * 0.001,
          z: (Math.random() - 0.5) * 0.001,
        },
        floatOffset: Math.random() * Math.PI * 2,
        floatSpeed: 0.0003 + Math.random() * 0.0002,
      };

      scene.add(mesh);
      shapes.push(mesh);
    }

    // Add subtle ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    // Add directional light for highlights
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.3);
    dirLight.position.set(5, 5, 5);
    scene.add(dirLight);

    // Animation loop
    let animationId;
    const clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();

      shapes.forEach((mesh, i) => {
        const data = mesh.userData;

        // Slow rotation
        mesh.rotation.x += data.rotationSpeed.x;
        mesh.rotation.y += data.rotationSpeed.y;
        mesh.rotation.z += data.rotationSpeed.z;

        // Gentle floating
        const floatY = Math.sin(elapsed * data.floatSpeed + data.floatOffset) * 0.1;
        mesh.position.y = data.originalPosition.y + floatY;

        // Slow orbital rotation
        const orbitalSpeed = 0.00005 + (i % 3) * 0.00002;
        const currentTheta = data.theta + elapsed * orbitalSpeed;
        const orbitalRadius = data.radius * 0.95;
        mesh.position.x = Math.sin(data.phi) * Math.cos(currentTheta) * orbitalRadius;
        mesh.position.z = Math.sin(data.phi) * Math.sin(currentTheta) * orbitalRadius;
      });

      renderer.render(scene, camera);
    };

    animate();

    // Handle resize
    const handleResize = () => {
      if (!container || !renderer || !camera) return;

      const width = container.clientWidth;
      const height = container.clientHeight;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    // ScrollTrigger parallax for camera
    if (!prefersReducedMotion) {
      ScrollTrigger.create({
        trigger: container,
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
        onUpdate: (self) => {
          const progress = self.progress;
          camera.position.y = progress * 1.5;
          camera.position.z = 5 + progress * 2;
          camera.lookAt(0, -progress * 1, 0);
        },
      });
    }

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      ScrollTrigger.getAll().forEach(t => t.kill());

      // Cleanup three.js objects
      shapes.forEach(mesh => {
        scene.remove(mesh);
        mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach(m => m.dispose());
        } else {
          mesh.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) {
    return <div className="hero-3d-fallback" style={{ position: 'absolute', inset: 0 }} />;
  }

  return (
    <div
      ref={containerRef}
      className="hero-3d-container"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'hidden' }}
    >
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
    </div>
  );
};

export default Hero3D;