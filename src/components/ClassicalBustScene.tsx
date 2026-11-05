import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

export default function ClassicalBustScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    camera.position.set(0, 0.1, 6.2);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      canvas.dataset.unavailable = 'true';
      return;
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    scene.add(new THREE.HemisphereLight(0xfff4df, 0x55301e, 2.5));
    const key = new THREE.DirectionalLight(0xffe2b0, 4.2);
    key.position.set(-3, 4, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xc57b24, 2.4);
    rim.position.set(4, 1, -2);
    scene.add(rim);

    const modelRoot = new THREE.Group();
    modelRoot.rotation.y = -0.24;
    scene.add(modelRoot);

    const draco = new DRACOLoader();
    draco.setDecoderPath('/draco/');
    const loader = new GLTFLoader();
    loader.setDRACOLoader(draco);

    let model: THREE.Object3D | null = null;
    let fittedSize: THREE.Vector3 | null = null;
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;
    let scrollRotation = 0;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    loader.load('/classical%20bust%203d%20model/classical-bust-web.glb', gltf => {
      model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const scale = 3.9 / Math.max(size.x, size.y, size.z);
      model.scale.setScalar(scale);
      model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
      fittedSize = size.multiplyScalar(scale);
      model.traverse(child => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          const material = child.material as THREE.MeshStandardMaterial;
          material.roughness = Math.max(material.roughness ?? 0.5, 0.48);
          material.needsUpdate = true;
        }
      });
      modelRoot.add(model);
      canvas.dataset.loaded = 'true';
      resize();
    });

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio, 1.75);
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(bounds.width, bounds.height, false);
      camera.aspect = bounds.width / Math.max(bounds.height, 1);
      if (fittedSize) {
        const verticalFov = THREE.MathUtils.degToRad(camera.fov);
        const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect);
        const distanceForHeight = (fittedSize.y / 2) / Math.tan(verticalFov / 2);
        const distanceForWidth = (fittedSize.x / 2) / Math.tan(horizontalFov / 2);
        camera.position.z = Math.max(distanceForHeight, distanceForWidth) * 1.12;
      }
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const onPointerMove = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      pointerY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    };
    const resetPointer = () => { pointerX = 0; pointerY = 0; };
    const updateScrollRotation = () => {
      const section = canvas.closest<HTMLElement>('[data-philosophy-section]');
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const scrollableDistance = Math.max(rect.height - window.innerHeight, window.innerHeight * 0.75);
      const progress = THREE.MathUtils.clamp(-rect.top / scrollableDistance, 0, 1);
      scrollRotation = progress * 0.38;
    };
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', resetPointer);
    window.addEventListener('scroll', updateScrollRotation, { passive: true });
    updateScrollRotation();

    const start = performance.now();
    const render = (time: number) => {
      const elapsed = (time - start) / 1000;
      const targetY = -0.24 + scrollRotation + (reducedMotion ? 0 : pointerX * 0.16);
      const targetX = reducedMotion ? 0 : pointerY * 0.045;
      modelRoot.rotation.y += (targetY - modelRoot.rotation.y) * 0.045;
      modelRoot.rotation.x += (targetX - modelRoot.rotation.x) * 0.045;
      modelRoot.position.y = reducedMotion ? 0 : Math.sin(elapsed * 0.55) * 0.025;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', resetPointer);
      window.removeEventListener('scroll', updateScrollRotation);
      draco.dispose();
      scene.traverse(object => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => material.dispose());
        }
      });
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="h-full w-full touch-pan-y opacity-0 transition-opacity duration-700 data-[loaded=true]:opacity-100" aria-label="Interactive three-dimensional classical bust" />;
}
