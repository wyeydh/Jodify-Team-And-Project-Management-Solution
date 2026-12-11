import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function Hero3DScene() {
  const mountRef = useRef(null);

  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount) return;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      45,
      currentMount.clientWidth / currentMount.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 18;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
      stencil: false,
      depth: true,
    });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    currentMount.appendChild(renderer.domElement);

    // 2. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x3b82f6, 4.5, 60); // Electric Blue
    pointLight1.position.set(10, 10, 10);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x8b5cf6, 3.5, 60); // Purple/Violet
    pointLight2.position.set(-10, -10, 10);
    scene.add(pointLight2);

    // 3. 3D Floating Geometry Elements
    const objectsGroup = new THREE.Group();
    scene.add(objectsGroup);

    // Main 3D Floating Torus Knot (Centerpiece with Ultra HD Segments)
    const torusKnotGeo = new THREE.TorusKnotGeometry(2.4, 0.65, 200, 48);
    const torusKnotMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.2,
      roughness: 0.2,
      metalness: 0.8,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      transparent: true,
      opacity: 0.85,
      wireframe: false,
    });
    const torusKnot = new THREE.Mesh(torusKnotGeo, torusKnotMat);
    torusKnot.position.set(0, 0, 0);
    objectsGroup.add(torusKnot);

    // Surrounding Outer Wireframe Sphere
    const wireSphereGeo = new THREE.IcosahedronGeometry(4.2, 2);
    const wireSphereMat = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      wireframe: true,
      transparent: true,
      opacity: 0.15,
    });
    const wireSphere = new THREE.Mesh(wireSphereGeo, wireSphereMat);
    objectsGroup.add(wireSphere);

    // Floating 3D Cubes & Shapes (Representing Projects & Tasks)
    const floatingCubes = [];
    const cubeGeo = new THREE.BoxGeometry(0.9, 0.9, 0.9);
    const cubeColors = [0x3b82f6, 0x6366f1, 0x10b981, 0xec4899, 0x8b5cf6];

    for (let i = 0; i < 14; i++) {
      const cubeMat = new THREE.MeshStandardMaterial({
        color: cubeColors[i % cubeColors.length],
        metalness: 0.6,
        roughness: 0.3,
        transparent: true,
        opacity: 0.75,
      });
      const cube = new THREE.Mesh(cubeGeo, cubeMat);

      // Random spherical distribution
      const radius = 6 + Math.random() * 5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);

      cube.position.x = radius * Math.sin(phi) * Math.cos(theta);
      cube.position.y = radius * Math.sin(phi) * Math.sin(theta);
      cube.position.z = radius * Math.cos(phi);

      cube.rotation.x = Math.random() * Math.PI;
      cube.rotation.y = Math.random() * Math.PI;

      // Custom motion parameters
      cube.userData = {
        speedX: (Math.random() - 0.5) * 0.015,
        speedY: (Math.random() - 0.5) * 0.015,
        rotSpeed: (Math.random() - 0.5) * 0.02,
        initialY: cube.position.y,
        floatPhase: Math.random() * Math.PI * 2,
      };

      objectsGroup.add(cube);
      floatingCubes.push(cube);
    }

    // 4. Glowing 3D Particle Constellation (Stars / Data nodes)
    const particleCount = 450;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    const c1 = new THREE.Color(0x38bdf8); // Sky blue
    const c2 = new THREE.Color(0x818cf8); // Indigo

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 35;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 35;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 35;

      const mixedColor = c1.clone().lerp(c2, Math.random());
      particleColors[i * 3] = mixedColor.r;
      particleColors[i * 3 + 1] = mixedColor.g;
      particleColors[i * 3 + 2] = mixedColor.b;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.12,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // 5. Mouse Parallax Interaction
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (event) => {
      const rect = currentMount.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      mouseX = (x / rect.width) * 2;
      mouseY = -(y / rect.height) * 2;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // 6. Responsive Resize Handling
    const handleResize = () => {
      if (!currentMount) return;
      const width = currentMount.clientWidth;
      const height = currentMount.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    // 7. Animation Loop
    let animationFrameId;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smooth camera parallax damping
      targetX = targetX + (mouseX * 2.2 - targetX) * 0.05;
      targetY = targetY + (mouseY * 2.2 - targetY) * 0.05;

      objectsGroup.rotation.y = elapsedTime * 0.2 + targetX * 0.5;
      objectsGroup.rotation.x = Math.sin(elapsedTime * 0.15) * 0.2 - targetY * 0.5;

      // Rotate centerpiece
      torusKnot.rotation.x = elapsedTime * 0.35;
      torusKnot.rotation.y = elapsedTime * 0.45;

      wireSphere.rotation.y = -elapsedTime * 0.1;
      wireSphere.rotation.z = elapsedTime * 0.08;

      // Animate floating cubes
      floatingCubes.forEach((cube) => {
        cube.rotation.x += cube.userData.rotSpeed;
        cube.rotation.y += cube.userData.rotSpeed;
        cube.position.y = cube.userData.initialY + Math.sin(elapsedTime * 1.5 + cube.userData.floatPhase) * 0.5;
      });

      // Slowly rotate particle field
      particles.rotation.y = -elapsedTime * 0.04;
      particles.rotation.x = elapsedTime * 0.02;

      // Dynamic light tracking
      pointLight1.position.x = Math.sin(elapsedTime * 0.8) * 12 + targetX * 5;
      pointLight1.position.y = Math.cos(elapsedTime * 0.8) * 12;

      renderer.render(scene, camera);
    };

    animate();

    // 8. Cleanup on unmount
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);

      if (currentMount && renderer.domElement) {
        currentMount.removeChild(renderer.domElement);
      }

      // Dispose resources
      torusKnotGeo.dispose();
      torusKnotMat.dispose();
      wireSphereGeo.dispose();
      wireSphereMat.dispose();
      cubeGeo.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden opacity-[0.14] dark:opacity-85 transition-opacity duration-300"
    />
  );
}
