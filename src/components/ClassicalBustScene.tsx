import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const painterlyShader = {
  uniforms: {
    tDiffuse: { value: null },
    resolution: { value: new THREE.Vector2(1, 1) },
    time: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 resolution;
    uniform float time;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float painterLuma(vec3 color) {
      return dot(color, vec3(0.2126, 0.7152, 0.0722));
    }

    void main() {
      vec4 source = texture2D(tDiffuse, vUv);
      if (source.a < 0.001) {
        gl_FragColor = source;
        return;
      }

      vec2 texel = 1.0 / max(resolution, vec2(1.0));
      vec3 left = texture2D(tDiffuse, vUv - vec2(texel.x * 1.5, 0.0)).rgb;
      vec3 right = texture2D(tDiffuse, vUv + vec2(texel.x * 1.5, 0.0)).rgb;
      vec3 above = texture2D(tDiffuse, vUv + vec2(0.0, texel.y * 1.5)).rgb;
      vec3 below = texture2D(tDiffuse, vUv - vec2(0.0, texel.y * 1.5)).rgb;
      float edge = length(right - left) + length(above - below);

      vec3 color = source.rgb;
      float luma = painterLuma(color);
      vec3 shadowTint = vec3(0.055, 0.095, 0.18);
      vec3 highlightTint = vec3(1.0, 0.84, 0.57);
      color = mix(color, color + shadowTint, (1.0 - luma) * 0.10);
      color = mix(color, color * highlightTint, smoothstep(0.58, 1.0, luma) * 0.08);

      float average = (color.r + color.g + color.b) / 3.0;
      color = mix(vec3(average), color, 1.08);
      color = floor(color * 30.0 + 0.5) / 30.0;

      vec2 canvasCell = floor(gl_FragCoord.xy * 0.48);
      float grain = hash(canvasCell + floor(time * 0.25));
      float diagonalStroke = sin(
        gl_FragCoord.x * 0.105 + gl_FragCoord.y * 0.038 + grain * 6.2831
      );
      float crossStroke = sin(
        gl_FragCoord.x * -0.028 + gl_FragCoord.y * 0.12
      );
      float pigment = (grain - 0.5) * 0.035 + diagonalStroke * 0.012 + crossStroke * 0.006;
      color *= 1.0 + pigment;
      color -= clamp(edge, 0.0, 1.0) * 0.045;

      gl_FragColor = vec4(clamp(color, 0.0, 1.0), source.a);
    }
  `,
};

function createBrushTexture(renderer: THREE.WebGLRenderer) {
  const textureCanvas = document.createElement('canvas');
  textureCanvas.width = 512;
  textureCanvas.height = 512;
  const context = textureCanvas.getContext('2d');
  if (!context) return null;

  context.fillStyle = '#d8d2c5';
  context.fillRect(0, 0, 512, 512);
  const image = context.getImageData(0, 0, 512, 512);
  for (let index = 0; index < image.data.length; index += 4) {
    const noise = 196 + Math.random() * 45;
    image.data[index] = noise;
    image.data[index + 1] = noise;
    image.data[index + 2] = noise;
    image.data[index + 3] = 255;
  }
  context.putImageData(image, 0, 0);

  context.globalAlpha = 0.18;
  context.lineCap = 'round';
  for (let stroke = 0; stroke < 145; stroke += 1) {
    const x = Math.random() * 560 - 24;
    const y = Math.random() * 512;
    const length = 30 + Math.random() * 105;
    context.strokeStyle = Math.random() > 0.45 ? '#fffdf4' : '#756d61';
    context.lineWidth = 0.5 + Math.random() * 2.8;
    context.beginPath();
    context.moveTo(x, y);
    context.bezierCurveTo(
      x + length * 0.3,
      y - 5 + Math.random() * 10,
      x + length * 0.7,
      y - 7 + Math.random() * 14,
      x + length,
      y + 4 - Math.random() * 8,
    );
    context.stroke();
  }

  const texture = new THREE.CanvasTexture(textureCanvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3.5, 3.5);
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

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
    renderer.toneMappingExposure = 1.12;

    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    const painterlyPass = new ShaderPass(painterlyShader);
    const outputPass = new OutputPass();
    composer.addPass(renderPass);
    composer.addPass(painterlyPass);
    composer.addPass(outputPass);
    const brushTexture = createBrushTexture(renderer);

    scene.add(new THREE.HemisphereLight(0xffedcf, 0x17264a, 0.72));
    const key = new THREE.DirectionalLight(0xffd59a, 5.4);
    key.position.set(-4.2, 5.5, 4.5);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x315f9b, 0.82);
    fill.position.set(4, -0.5, 3);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xc83f25, 1.65);
    rim.position.set(4.5, 2, -3);
    scene.add(rim);
    const goldBounce = new THREE.PointLight(0xd89b32, 1.15, 12, 2);
    goldBounce.position.set(-1.8, -2.5, 3.4);
    scene.add(goldBounce);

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
          const materials = Array.isArray(child.material)
            ? child.material
            : [child.material];
          materials.forEach(sourceMaterial => {
            if (!(sourceMaterial instanceof THREE.MeshStandardMaterial)) return;
            const material = sourceMaterial;
            const hsl = { h: 0, s: 0, l: 0 };
            material.color.getHSL(hsl);
            if (hsl.s < 0.2) {
              material.color.lerp(new THREE.Color(0xe2c99e), 0.12);
            }
            material.roughness = Math.max(
              material.roughness ?? 0.5,
              material.metalness > 0.42 ? 0.56 : 0.76,
            );
            if (brushTexture && child.geometry.attributes.uv) {
              material.bumpMap = brushTexture;
              material.bumpScale = material.metalness > 0.42 ? 0.012 : 0.028;
              material.roughnessMap = brushTexture;
            }
            material.envMapIntensity = Math.min(material.envMapIntensity ?? 1, 0.65);
            material.needsUpdate = true;
          });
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
      composer.setPixelRatio(pixelRatio);
      composer.setSize(bounds.width, bounds.height);
      painterlyPass.uniforms.resolution.value.set(
        Math.max(bounds.width * pixelRatio, 1),
        Math.max(bounds.height * pixelRatio, 1),
      );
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
      painterlyPass.uniforms.time.value = elapsed;
      composer.render();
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
      brushTexture?.dispose();
      scene.traverse(object => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => material.dispose());
        }
      });
      renderer.dispose();
      composer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="h-full w-full touch-pan-y opacity-0 transition-opacity duration-700 data-[loaded=true]:opacity-100" aria-label="Interactive three-dimensional classical bust" />;
}
