import React, { useLayoutEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { FXAAPass } from 'three/examples/jsm/postprocessing/FXAAPass.js';

function buildDaylightMosqueEnvScene(): THREE.Scene {
  const env = new THREE.Scene();
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);

  // Bright warm ivory interior ambient shell
  const roomMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#E8E1D3'),
    side: THREE.BackSide,
  });
  const room = new THREE.Mesh(boxGeo, roomMat);
  room.scale.set(16, 10, 16);
  env.add(room);

  // Soft sunlit ceiling bounce panels
  const ceilingLightMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#FFF8EC').multiplyScalar(1.8),
  });
  [-2.2, 2.2].forEach((x) => {
    const strip = new THREE.Mesh(boxGeo, ceilingLightMat);
    strip.position.set(x, 4.7, 0);
    strip.scale.set(1.6, 0.15, 11);
    env.add(strip);
  });

  // Clean natural daylight window panels on left & right walls
  const windowLightMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#F2F7FC').multiplyScalar(2.1),
  });
  [-7.6, 7.6].forEach((x) => {
    const winPanel = new THREE.Mesh(boxGeo, windowLightMat);
    winPanel.position.set(x, 1.4, 0);
    winPanel.scale.set(0.15, 4.2, 10);
    env.add(winPanel);
  });

  // Gentle emerald carpet floor bounce
  const floorBounceMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#275443'),
  });
  const floorPanel = new THREE.Mesh(boxGeo, floorBounceMat);
  floorPanel.position.set(0, -4.7, 0);
  floorPanel.scale.set(14, 0.15, 14);
  env.add(floorPanel);

  return env;
}

const DAYLIGHT_GRADE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uVignette: { value: 0.07 },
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

      // Subtle crisp daylight film curve without darkening or blue cast
      vec3 curved = col * col * (3.0 - 2.0 * col);
      col = mix(col, curved, 0.08);

      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(luma), col, 1.04);

      vec2 centered = (vUv - 0.5) * vec2(1.04, 1.0);
      float vig = 1.0 - smoothstep(0.46, 0.94, length(centered)) * uVignette;
      col *= vig;

      float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
      col = clamp(col + dither, 0.0, 1.0);

      gl_FragColor = vec4(col, tex.a);
    }
  `,
};

export interface MosqueRenderRigProps {
  exposure?: number;
  fps?: number;
}

export const MosqueRenderRig: React.FC<MosqueRenderRigProps> = ({
  exposure = 1.04,
  fps = 30,
}) => {
  const { gl, scene, camera, size } = useThree();

  useLayoutEffect(() => {
    const prevToneMapping = gl.toneMapping;
    const prevExposure = gl.toneMappingExposure;
    const prevEnv = scene.environment;
    const prevEnvIntensity = scene.environmentIntensity;

    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure;
    gl.outputColorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(gl);
    const envScene = buildDaylightMosqueEnvScene();
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.62;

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

    const composer = new EffectComposer(gl, baseTarget);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const outputPass = new OutputPass();
    outputPass.material.depthTest = false;
    outputPass.material.depthWrite = false;
    composer.addPass(outputPass);

    const gradePass = new ShaderPass(DAYLIGHT_GRADE_SHADER);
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
      fxaaPass.dispose();
      gradePass.dispose();
      outputPass.dispose();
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

  return null;
};
