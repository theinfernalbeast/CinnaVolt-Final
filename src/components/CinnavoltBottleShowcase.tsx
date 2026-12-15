import React, { useEffect, useRef, useState } from 'react';
import {
  ACESFilmicToneMapping,
  CanvasTexture,
  CircleGeometry,
  Color,
  DirectionalLight,
  EquirectangularReflectionMapping,
  Group,
  HemisphereLight,
  LatheGeometry,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from 'three';
import { BOTTLE_SOURCE_IMAGE_URL } from '../constants/launch';
import { BottleStaticCutout } from './BottleStaticCutout';

interface CinnavoltBottleShowcaseProps {
  scrollProgress?: number;
}

// Exact pixel crop of the bottle inside the 945x2048 source image
const CROP_X = 430;
const CROP_Y = 804;
const CROP_W = 382;
const CROP_H = 818;

// Wider, slightly fatter 75 mL shot proportions
const R_MAX = 0.725;
const H_TOTAL = 2.58;
const Y_MIN = -H_TOTAL / 2;
const Y_MAX = H_TOTAL / 2;

function toY(pxY: number): number {
  return Y_MAX - (pxY / CROP_H) * H_TOTAL;
}

function toR(pxHalfW: number): number {
  return (pxHalfW / 191) * R_MAX;
}

/**
 * Generates a fast 128x64 procedural dark-studio reflection texture in <0.5ms
 * (eliminates heavy RoomEnvironment + PMREM shader compilation stalls).
 */
function createDarkStudioEnvTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  // Dark moody studio surround
  ctx.fillStyle = '#070609';
  ctx.fillRect(0, 0, 128, 64);

  // Subtle vertical key softbox highlight strip
  const keyGrad = ctx.createLinearGradient(22, 0, 38, 0);
  keyGrad.addColorStop(0, 'rgba(255,245,225,0)');
  keyGrad.addColorStop(0.5, 'rgba(255,245,225,0.55)');
  keyGrad.addColorStop(1, 'rgba(255,245,225,0)');
  ctx.fillStyle = keyGrad;
  ctx.fillRect(22, 6, 16, 52);

  // Subtle warm amber rim reflection on opposite side
  const rimGrad = ctx.createLinearGradient(88, 0, 106, 0);
  rimGrad.addColorStop(0, 'rgba(255,150,40,0)');
  rimGrad.addColorStop(0.5, 'rgba(255,150,40,0.42)');
  rimGrad.addColorStop(1, 'rgba(255,150,40,0)');
  ctx.fillStyle = rimGrad;
  ctx.fillRect(88, 8, 18, 48);

  // Gentle overhead reflection for metallic gold cap top
  const topGrad = ctx.createLinearGradient(0, 0, 0, 14);
  topGrad.addColorStop(0, 'rgba(255,240,210,0.45)');
  topGrad.addColorStop(1, 'rgba(255,240,210,0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, 128, 14);

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.mapping = EquirectangularReflectionMapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Low-key dark studio 3D bottle showcase using tree-shaken Three.js imports
 * and zero-stall procedural studio reflections.
 */
const CinnavoltBottleShowcase: React.FC<CinnavoltBottleShowcaseProps> = ({
  scrollProgress = 0,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef(scrollProgress);
  const smoothScrollRef = useRef(scrollProgress);
  const pointerRef = useRef({ x: 0, y: 0 });
  const twistImpulseRef = useRef(0);
  const hopImpulseRef = useRef(0);
  const [fallbackMode, setFallbackMode] = useState(false);
  const [textureReady, setTextureReady] = useState(false);

  useEffect(() => {
    scrollRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    const width = container.clientWidth || 300;
    const height = container.clientHeight || 375;

    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackMode(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new Scene();
    const envTex = createDarkStudioEnvTexture();
    scene.environment = envTex;

    const camera = new PerspectiveCamera(28, width / height, 0.1, 40);
    camera.position.set(0, 0.1, 6.75);
    camera.lookAt(0, -0.02, 0);

    // Darkish, moody low-key studio lighting
    const hemiLight = new HemisphereLight(0xffe8cc, 0x0b0706, 0.54);
    scene.add(hemiLight);

    const keyLight = new DirectionalLight(0xfff1dc, 0.85);
    keyLight.position.set(-3.2, 4.0, 4.2);
    scene.add(keyLight);

    const rimLight = new DirectionalLight(0xff8c24, 1.05);
    rimLight.position.set(3.4, 1.6, -2.6);
    scene.add(rimLight);

    const bottleGroup = new Group();
    scene.add(bottleGroup);

    // 1. Slightly wider/fatter 3D bottle silhouette
    const profilePoints = [
      new Vector2(toR(145), toY(816)),
      new Vector2(toR(170), toY(804)),
      new Vector2(toR(184), toY(782)),
      new Vector2(toR(189), toY(752)),
      new Vector2(toR(189), toY(282)),
      new Vector2(toR(186), toY(248)),
      new Vector2(toR(172), toY(224)),
      new Vector2(toR(142), toY(209)),
      new Vector2(toR(121), toY(198)),
      new Vector2(toR(106), toY(184)),
      new Vector2(toR(106), toY(151)),
      new Vector2(toR(122), toY(145)),
      new Vector2(toR(122), toY(126)),
      new Vector2(toR(120), toY(120)),
      new Vector2(toR(120), toY(18)),
      new Vector2(toR(112), toY(4)),
    ];

    const bodyGeo = new LatheGeometry(profilePoints, 64);
    bodyGeo.computeVertexNormals();

    const posAttr = bodyGeo.attributes.position;
    const uvAttr = bodyGeo.attributes.uv;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const vz = posAttr.getZ(i);

      const rRow = Math.hypot(vx, vz);
      let u = 0.5 + vx / (2 * R_MAX * 1.03);
      if (vz < 0) {
        u =
          vx >= 0
            ? 0.5 + rRow / (2 * R_MAX * 1.03)
            : 0.5 - rRow / (2 * R_MAX * 1.03);
      }
      u = MathUtils.clamp(u, 0.015, 0.985);
      const v = MathUtils.clamp((vy - Y_MIN) / H_TOTAL, 0.004, 0.996);
      uvAttr.setXY(i, u, v);
    }
    uvAttr.needsUpdate = true;

    const cropCanvas = document.createElement('canvas');
    cropCanvas.width = CROP_W;
    cropCanvas.height = CROP_H;
    const cropCtx = cropCanvas.getContext('2d')!;
    cropCtx.fillStyle = '#3d0c03';
    cropCtx.fillRect(0, 0, CROP_W, CROP_H);

    const bottleTexture = new CanvasTexture(cropCanvas);
    bottleTexture.colorSpace = SRGBColorSpace;
    bottleTexture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

    const bottleMat = new MeshPhysicalMaterial({
      map: bottleTexture,
      roughness: 0.28,
      metalness: 0.06,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      reflectivity: 0.78,
      envMapIntensity: 0.68,
    });

    const bottleMesh = new Mesh(bodyGeo, bottleMat);
    bottleGroup.add(bottleMesh);

    // 2. Dark brushed gold cap lid disc
    const capTopGeo = new CircleGeometry(toR(112), 48);
    const capTopMat = new MeshPhysicalMaterial({
      color: new Color('#9e6c18'),
      metalness: 0.88,
      roughness: 0.28,
      clearcoat: 0.35,
      envMapIntensity: 0.9,
    });
    const capTopMesh = new Mesh(capTopGeo, capTopMat);
    capTopMesh.rotation.x = -Math.PI / 2;
    capTopMesh.position.y = toY(4);
    bottleGroup.add(capTopMesh);

    // 3. Dark glass base disc
    const baseDiscGeo = new CircleGeometry(toR(145), 48);
    const baseDiscMat = new MeshPhysicalMaterial({
      color: new Color('#420d03'),
      roughness: 0.18,
      metalness: 0.05,
      clearcoat: 0.85,
    });
    const baseDiscMesh = new Mesh(baseDiscGeo, baseDiscMat);
    baseDiscMesh.rotation.x = Math.PI / 2;
    baseDiscMesh.position.y = toY(816);
    bottleGroup.add(baseDiscMesh);

    let disposed = false;
    let frameId = 0;
    let timerId = 0;
    let inViewport = true;
    let isRunning = false;
    const startTime = performance.now();
    let lastFrameTime = startTime;

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (disposed) return;
      cropCtx.drawImage(
        img,
        CROP_X,
        CROP_Y,
        CROP_W,
        CROP_H,
        0,
        0,
        CROP_W,
        CROP_H
      );
      bottleTexture.needsUpdate = true;
      setTextureReady(true);
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    };
    img.onerror = () => {
      if (!disposed) setFallbackMode(true);
    };
    img.src = BOTTLE_SOURCE_IMAGE_URL;

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion || isSoftwareGl) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerRef.current.x = MathUtils.clamp(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -1,
        1
      );
      pointerRef.current.y = MathUtils.clamp(
        ((e.clientY - rect.top) / rect.height) * 2 - 1,
        -1,
        1
      );
    };
    const handlePointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };
    const handlePointerDown = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const rect = renderer.domElement.getBoundingClientRect();
      const side = e.clientX - rect.left >= rect.width * 0.5 ? 1 : -1;
      twistImpulseRef.current = side * 0.72;
      hopImpulseRef.current = 0.055;
    };
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(200, Math.floor(entry.contentRect.width));
        const h = Math.max(280, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        if (prefersReducedMotion) {
          renderer.render(scene, camera);
        }
      }
    });
    resizeObserver.observe(container);

    function scheduleNextFrame() {
      if (disposed || prefersReducedMotion || isRunning) return;
      if (!inViewport || document.hidden) return;
      isRunning = true;
      if (isSoftwareGl) {
        afterDraw(() => {
          isRunning = false;
          animate();
        });
      } else {
        frameId = requestAnimationFrame(() => {
          isRunning = false;
          animate();
        });
      }
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext | null;
      if (!gl || typeof gl.fenceSync !== 'function') {
        timerId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        timerId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          timerId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          timerId = window.setTimeout(cb, 80);
        }
      };
      timerId = window.setTimeout(poll, 5);
    }

    const animate = () => {
      if (disposed || !inViewport || document.hidden) return;

      const now = performance.now();
      const delta = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;
      const elapsed = (now - startTime) / 1000;

      if (!prefersReducedMotion) {
        smoothScrollRef.current = MathUtils.damp(
          smoothScrollRef.current,
          scrollRef.current,
          5.5,
          delta
        );

        const idleYaw = Math.sin(elapsed * 1.0) * 0.14;
        const idlePitch = Math.cos(elapsed * 0.8) * 0.035;
        const idleRoll = Math.sin(elapsed * 0.85) * 0.02;
        const floatY = Math.sin(elapsed * 1.35) * 0.035;

        twistImpulseRef.current = MathUtils.damp(
          twistImpulseRef.current,
          0,
          4.2,
          delta
        );
        hopImpulseRef.current = MathUtils.damp(
          hopImpulseRef.current,
          0,
          5.0,
          delta
        );

        const targetYaw =
          idleYaw +
          pointerRef.current.x * 0.34 +
          smoothScrollRef.current * 0.24 +
          twistImpulseRef.current;
        const targetPitch = idlePitch + pointerRef.current.y * 0.14;
        const targetRoll = idleRoll - pointerRef.current.x * 0.045;

        bottleGroup.rotation.y = MathUtils.damp(
          bottleGroup.rotation.y,
          targetYaw,
          5.8,
          delta
        );
        bottleGroup.rotation.x = MathUtils.damp(
          bottleGroup.rotation.x,
          targetPitch,
          5.2,
          delta
        );
        bottleGroup.rotation.z = MathUtils.damp(
          bottleGroup.rotation.z,
          targetRoll,
          5.2,
          delta
        );
        bottleGroup.position.y =
          floatY - smoothScrollRef.current * 0.09 + hopImpulseRef.current;
      }

      renderer.render(scene, camera);
      scheduleNextFrame();
    };

    const visibilityObserver =
      !prefersReducedMotion && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              inViewport = Boolean(entry?.isIntersecting);
              if (inViewport && !document.hidden) {
                lastFrameTime = performance.now();
                scheduleNextFrame();
              }
            },
            { threshold: 0.05 }
          )
        : null;
    visibilityObserver?.observe(container);

    const handleVisibilityChange = () => {
      if (!document.hidden && inViewport) {
        lastFrameTime = performance.now();
        scheduleNextFrame();
      }
    };
    if (!prefersReducedMotion) {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      resizeObserver.disconnect();
      visibilityObserver?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      bodyGeo.dispose();
      bottleMat.dispose();
      bottleTexture.dispose();
      capTopGeo.dispose();
      capTopMat.dispose();
      baseDiscGeo.dispose();
      baseDiscMat.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative flex items-center justify-center w-full">
      <div className="relative w-full max-w-[310px] h-[320px] sm:h-[380px] flex items-center justify-center transition-transform duration-200 hover:scale-[1.015] active:scale-[0.985]">
        {/* Whisper-quiet darkish studio rim (subtle contrast without harsh glow) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-8 rounded-full bg-[radial-gradient(circle_at_50%_48%,rgba(255,160,20,0.065),rgba(255,61,31,0.035)_45%,transparent_72%)] blur-2xl"
        />

        {fallbackMode ? (
          <BottleStaticCutout />
        ) : (
          <>
            {!textureReady && (
              <div className="absolute inset-0 z-20 flex items-center justify-center">
                <BottleStaticCutout />
              </div>
            )}
            <div
              ref={mountRef}
              aria-label="Cinnavolt 75 mL cinnamon energy shot bottle with subtle 3D tilt"
              className={`relative z-10 w-full h-full touch-pan-y cursor-grab active:cursor-grabbing transition-opacity duration-200 ${
                textureReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default CinnavoltBottleShowcase;
