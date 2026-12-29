import React, { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { FXAAPass } from 'three/examples/jsm/postprocessing/FXAAPass.js';
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';

function buildNightShopEnvironmentScene(): THREE.Scene {
  const env = new THREE.Scene();
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);

  const roomMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#0E1B34'),
    side: THREE.BackSide,
  });
  const room = new THREE.Mesh(boxGeo, roomMat);
  room.scale.set(16, 10, 16);
  env.add(room);

  const warmPanelMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#FFE4BD').multiplyScalar(2.6),
  });
  [-2.6, 2.6].forEach((x) => {
    const strip = new THREE.Mesh(boxGeo, warmPanelMat);
    strip.position.set(x, 4.6, 0);
    strip.scale.set(1.2, 0.15, 10);
    env.add(strip);
  });

  const cyanPanelMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#22D3EE').multiplyScalar(1.35),
  });
  const cyanStrip = new THREE.Mesh(boxGeo, cyanPanelMat);
  cyanStrip.position.set(0, 1.8, -7.6);
  cyanStrip.scale.set(9, 0.6, 0.15);
  env.add(cyanStrip);

  const coolFillMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#3B5F8F').multiplyScalar(0.95),
  });
  const frontFill = new THREE.Mesh(boxGeo, coolFillMat);
  frontFill.position.set(0, 1.4, 7.6);
  frontFill.scale.set(10, 4.5, 0.15);
  env.add(frontFill);

  const floorBounceMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#2B2620'),
  });
  const floorPanel = new THREE.Mesh(boxGeo, floorBounceMat);
  floorPanel.position.set(0, -4.7, 0);
  floorPanel.scale.set(14, 0.15, 14);
  env.add(floorPanel);

  return env;
}

class SubtleFarDofPass extends Pass {
  private material: THREE.ShaderMaterial;
  private fsQuad: FullScreenQuad;
  public uniforms: {
    tDiffuse: { value: THREE.Texture | null };
    tDepth: { value: THREE.Texture | null };
    uResolution: { value: THREE.Vector2 };
    uNear: { value: number };
    uFar: { value: number };
    uFocusDistance: { value: number };
    uFocusRange: { value: number };
    uFalloff: { value: number };
    uMaxBlur: { value: number };
  };

  constructor(width: number, height: number, near: number, far: number) {
    super();
    this.needsSwap = true;

    this.uniforms = {
      tDiffuse: { value: null },
      tDepth: { value: null },
      uResolution: { value: new THREE.Vector2(width, height) },
      uNear: { value: near },
      uFar: { value: far },
      uFocusDistance: { value: 2.2 },
      uFocusRange: { value: 1.1 },
      uFalloff: { value: 3.4 },
      uMaxBlur: { value: 0.0022 },
    };

    this.material = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: this.uniforms,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        #include <packing>
        uniform sampler2D tDiffuse;
        uniform sampler2D tDepth;
        uniform vec2 uResolution;
        uniform float uNear;
        uniform float uFar;
        uniform float uFocusDistance;
        uniform float uFocusRange;
        uniform float uFalloff;
        uniform float uMaxBlur;
        varying vec2 vUv;

        float linearDist(vec2 uv) {
          float z = texture2D(tDepth, uv).x;
          return -perspectiveDepthToViewZ(z, uNear, uFar);
        }

        void main() {
          vec4 center = texture2D(tDiffuse, vUv);
          if (uMaxBlur <= 0.00005) {
            gl_FragColor = center;
            return;
          }

          float dist = linearDist(vUv);
          float coc = smoothstep(
            uFocusDistance + uFocusRange,
            uFocusDistance + uFocusRange + uFalloff,
            dist
          );

          if (coc < 0.02) {
            gl_FragColor = center;
            return;
          }

          vec2 aspectScale = vec2(uResolution.y / max(1.0, uResolution.x), 1.0);
          float radius = coc * uMaxBlur;

          vec3 sum = center.rgb;
          float total = 1.0;

          const float GOLDEN = 2.39996323;
          for (int i = 1; i <= 12; i++) {
            float fi = float(i);
            float r = sqrt(fi / 12.0) * radius;
            float a = fi * GOLDEN;
            vec2 offset = vec2(cos(a), sin(a)) * r * aspectScale;
            vec2 suv = clamp(vUv + offset, vec2(0.001), vec2(0.999));

            float sDist = linearDist(suv);
            float sWeight = smoothstep(
              uFocusDistance + uFocusRange * 0.65,
              uFocusDistance + uFocusRange * 1.15,
              sDist
            );

            sum += texture2D(tDiffuse, suv).rgb * sWeight;
            total += sWeight;
          }

          gl_FragColor = vec4(sum / total, center.a);
        }
      `,
    });

    this.fsQuad = new FullScreenQuad(this.material);
  }

  override setSize(width: number, height: number): void {
    this.uniforms.uResolution.value.set(width, height);
  }

  override render(
    renderer: THREE.WebGLRenderer,
    writeBuffer: THREE.WebGLRenderTarget,
    readBuffer: THREE.WebGLRenderTarget
  ): void {
    this.uniforms.tDiffuse.value = readBuffer.texture;
    this.uniforms.tDepth.value = readBuffer.depthTexture ?? null;

    if (this.renderToScreen) {
      renderer.setRenderTarget(null);
      this.fsQuad.render(renderer);
    } else {
      renderer.setRenderTarget(writeBuffer);
      if (this.clear) renderer.clear();
      this.fsQuad.render(renderer);
    }
  }

  override dispose(): void {
    this.material.dispose();
    this.fsQuad.dispose();
  }
}

const CINEMATIC_GRADE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uVignette: { value: 0.2 },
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
    uniform float uVignette;
    varying vec2 vUv;

    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 col = tex.rgb;

      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      float shadowMask = 1.0 - smoothstep(0.04, 0.42, luma);
      float highlightMask = smoothstep(0.58, 0.96, luma);

      col += shadowMask * vec3(-0.008, 0.001, 0.016);
      col += highlightMask * vec3(0.011, 0.005, -0.006);

      vec3 curved = col * col * (3.0 - 2.0 * col);
      col = mix(col, curved, 0.13);
      col = max(col, vec3(0.011, 0.018, 0.032));

      float g = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(g), col, 1.05);

      vec2 centered = (vUv - 0.5) * vec2(1.05, 1.0);
      float vig = 1.0 - smoothstep(0.36, 0.86, length(centered)) * uVignette;
      col *= vig;

      float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
      col = clamp(col + dither, 0.0, 1.0);

      gl_FragColor = vec4(col, tex.a);
    }
  `,
};

export interface RenderQualityRigProps {
  focusDistance: number;
  dofBlur: number;
  focusRange?: number;
  bloomStrength?: number;
  exposure?: number;
  fps?: number;
}

export const RenderQualityRig: React.FC<RenderQualityRigProps> = ({
  focusDistance,
  dofBlur,
  focusRange = 1.25,
  bloomStrength = 0.22,
  exposure = 1.06,
  fps = 30,
}) => {
  const { gl, scene, camera, size } = useThree();
  const dofPassRef = useRef<SubtleFarDofPass | null>(null);
  const bloomPassRef = useRef<UnrealBloomPass | null>(null);
  const paramsRef = useRef({
    focusDistance,
    focusRange,
    dofBlur,
    bloomStrength,
  });
  paramsRef.current = { focusDistance, focusRange, dofBlur, bloomStrength };

  if (dofPassRef.current) {
    dofPassRef.current.uniforms.uFocusDistance.value = focusDistance;
    dofPassRef.current.uniforms.uFocusRange.value = focusRange;
    dofPassRef.current.uniforms.uMaxBlur.value = dofBlur;
    if (camera instanceof THREE.PerspectiveCamera) {
      dofPassRef.current.uniforms.uNear.value = camera.near;
      dofPassRef.current.uniforms.uFar.value = camera.far;
    }
  }
  if (bloomPassRef.current) {
    bloomPassRef.current.strength = bloomStrength;
  }

  useLayoutEffect(() => {
    const prevToneMapping = gl.toneMapping;
    const prevExposure = gl.toneMappingExposure;
    const prevEnv = scene.environment;
    const prevEnvIntensity = scene.environmentIntensity;

    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure;
    gl.outputColorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(gl);
    const envScene = buildNightShopEnvironmentScene();
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.58;

    const dpr = gl.getPixelRatio();
    const rtW = Math.max(2, Math.round(size.width * dpr));
    const rtH = Math.max(2, Math.round(size.height * dpr));

    const supportsFloat =
      gl.capabilities.isWebGL2 &&
      (gl.extensions.has('EXT_color_buffer_float') ||
        gl.extensions.has('EXT_color_buffer_half_float'));
    const rtType = supportsFloat ? THREE.HalfFloatType : THREE.UnsignedByteType;

    const baseTarget = new THREE.WebGLRenderTarget(rtW, rtH, {
      type: rtType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });
    const depth1 = new THREE.DepthTexture(rtW, rtH);
    depth1.format = THREE.DepthFormat;
    depth1.type = THREE.UnsignedIntType;
    baseTarget.depthTexture = depth1;

    const composer = new EffectComposer(gl, baseTarget);
    const depth2 = new THREE.DepthTexture(rtW, rtH);
    depth2.format = THREE.DepthFormat;
    depth2.type = THREE.UnsignedIntType;
    composer.renderTarget2.depthTexture = depth2;

    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const near = camera instanceof THREE.PerspectiveCamera ? camera.near : 0.05;
    const far = camera instanceof THREE.PerspectiveCamera ? camera.far : 120;
    const dofPass = new SubtleFarDofPass(rtW, rtH, near, far);
    dofPass.uniforms.uFocusDistance.value = paramsRef.current.focusDistance;
    dofPass.uniforms.uFocusRange.value = paramsRef.current.focusRange;
    dofPass.uniforms.uMaxBlur.value = paramsRef.current.dofBlur;
    dofPassRef.current = dofPass;
    composer.addPass(dofPass);

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(rtW, rtH),
      paramsRef.current.bloomStrength,
      0.42,
      0.92
    );
    bloomPassRef.current = bloomPass;
    composer.addPass(bloomPass);

    const outputPass = new OutputPass();
    outputPass.material.depthTest = false;
    outputPass.material.depthWrite = false;
    composer.addPass(outputPass);

    const gradePass = new ShaderPass(CINEMATIC_GRADE_SHADER);
    gradePass.material.depthTest = false;
    gradePass.material.depthWrite = false;
    composer.addPass(gradePass);

    const fxaaPass = new FXAAPass();
    fxaaPass.material.depthTest = false;
    fxaaPass.material.depthWrite = false;
    composer.addPass(fxaaPass);
    composer.setSize(size.width, size.height);

    const originalRender = gl.render.bind(gl);
    let renderingComposer = false;
    gl.render = ((s: THREE.Object3D, c: THREE.Camera) => {
      if (renderingComposer || s !== scene || c !== camera) {
        originalRender(s, c);
        return;
      }
      renderingComposer = true;
      try {
        composer.render(1 / fps);
      } finally {
        renderingComposer = false;
      }
    }) as typeof gl.render;

    return () => {
      gl.render = originalRender;
      dofPassRef.current = null;
      bloomPassRef.current = null;
      fxaaPass.dispose();
      gradePass.dispose();
      outputPass.dispose();
      bloomPass.dispose();
      dofPass.dispose();
      depth1.dispose();
      depth2.dispose();
      composer.dispose();
      envRT.dispose();
      envScene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      pmrem.dispose();
      scene.environment = prevEnv;
      scene.environmentIntensity = prevEnvIntensity;
      gl.toneMapping = prevToneMapping;
      gl.toneMappingExposure = prevExposure;
    };
  }, [gl, scene, camera, size.width, size.height, fps, exposure]);

  useLayoutEffect(() => {
    if (dofPassRef.current) {
      dofPassRef.current.uniforms.uFocusDistance.value = focusDistance;
      dofPassRef.current.uniforms.uFocusRange.value = focusRange;
      dofPassRef.current.uniforms.uMaxBlur.value = dofBlur;
    }
    if (bloomPassRef.current) {
      bloomPassRef.current.strength = bloomStrength;
    }
  }, [focusDistance, focusRange, dofBlur, bloomStrength]);

  return null;
};
