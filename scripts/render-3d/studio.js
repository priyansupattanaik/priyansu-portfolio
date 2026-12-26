import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

export const WIDTH = 1280;
export const HEIGHT = 800;

export const PALETTE = {
  obsidian: 0x080c14,
  chassis: 0x0e1420,
  aluminum: 0x263145,
  cobalt: 0x2f4bff,
  ice: 0xa8dcff,
  mint: 0x9ff0d2,
  amber: 0xff9f43,
  alert: 0xff4d6d,
};

export function createProceduralTextures() {
  // 1. Anodized obsidian micro-grid deck
  const deckAlbedo = document.createElement("canvas");
  deckAlbedo.width = 512;
  deckAlbedo.height = 512;
  const da = deckAlbedo.getContext("2d");
  da.fillStyle = "#090d16";
  da.fillRect(0, 0, 512, 512);
  da.strokeStyle = "rgba(168, 220, 255, 0.045)";
  da.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) {
    da.beginPath();
    da.moveTo(i, 0);
    da.lineTo(i, 512);
    da.stroke();
    da.beginPath();
    da.moveTo(0, i);
    da.lineTo(512, i);
    da.stroke();
  }

  const deckRough = document.createElement("canvas");
  deckRough.width = 512;
  deckRough.height = 512;
  const dr = deckRough.getContext("2d");
  dr.fillStyle = "rgb(72, 72, 72)";
  dr.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4500; i += 1) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 23421.631) % 1;
    const v = 55 + Math.floor(Math.abs((x * 13 + y * 7) % 1) * 45);
    dr.fillStyle = `rgb(${v},${v},${v})`;
    dr.fillRect(Math.abs(x) * 512, Math.abs(y) * 512, 2, 2);
  }

  // 2. Brushed aluminum housing texture
  const alumAlbedo = document.createElement("canvas");
  alumAlbedo.width = 256;
  alumAlbedo.height = 256;
  const aa = alumAlbedo.getContext("2d");
  aa.fillStyle = "#1c2434";
  aa.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const shade = 26 + ((y * 17) % 12);
    aa.fillStyle = `rgb(${shade}, ${shade + 7}, ${shade + 18})`;
    aa.fillRect(0, y, 256, 1);
  }

  const alumBump = document.createElement("canvas");
  alumBump.width = 256;
  alumBump.height = 256;
  const ab = alumBump.getContext("2d");
  ab.fillStyle = "rgb(128,128,128)";
  ab.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const v = 110 + ((y * 23) % 36);
    ab.fillStyle = `rgb(${v},${v},${v})`;
    ab.fillRect(0, y, 256, 1);
  }

  const makeTex = (canvas, repeatX = 1, repeatY = 1, srgb = false) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    deckMap: makeTex(deckAlbedo, 10, 10, true),
    deckRoughMap: makeTex(deckRough, 8, 8, false),
    alumMap: makeTex(alumAlbedo, 2, 2, true),
    alumBumpMap: makeTex(alumBump, 2, 2, false),
  };
}

export function createVolumetricCone({
  topRadius = 0.08,
  bottomRadius = 1.6,
  height = 3.2,
  color = PALETTE.ice,
  opacity = 0.22,
} = {}) {
  const geom = new THREE.CylinderGeometry(topRadius, bottomRadius, height, 40, 1, true);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        float fresnel = pow(abs(dot(vNormalView, vViewDir)), 1.7);
        float verticalFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
        float alpha = uOpacity * fresnel * verticalFade;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
  return new THREE.Mesh(geom, mat);
}

export function createStudio() {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
    preserveDrawingBuffer: true,
  });
  renderer.setSize(WIDTH, HEIGHT);
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETTE.obsidian);
  scene.fog = new THREE.FogExp2(PALETTE.obsidian, 0.042);

  const camera = new THREE.PerspectiveCamera(36, WIDTH / HEIGHT, 0.1, 100);
  camera.position.set(0, 3.6, 8.8);
  camera.lookAt(0, 0.85, 0);

  // Studio Lighting: Ice key, Cobalt fill, subtle warm rim
  const hemi = new THREE.HemisphereLight(0xa8dcff, 0x080c14, 0.65);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xd8ecff, 2.2);
  keyLight.position.set(-4.5, 7.5, 5.5);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(PALETTE.cobalt, 1.35);
  fillLight.position.set(5.5, 3.5, 3.5);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffe1b8, 0.9);
  rimLight.position.set(1.5, 4.5, -6.5);
  scene.add(rimLight);

  const textures = createProceduralTextures();

  // Planar reflective studio floor + matte anodized obsidian micro-grid overlay
  const reflector = new Reflector(new THREE.PlaneGeometry(26, 26), {
    clipBias: 0.003,
    textureWidth: 640,
    textureHeight: 400,
    color: 0x1a2336,
  });
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.y = 0;
  scene.add(reflector);

  const deckOverlay = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 26),
    new THREE.MeshStandardMaterial({
      map: textures.deckMap,
      roughnessMap: textures.deckRoughMap,
      roughness: 0.44,
      metalness: 0.68,
      transparent: true,
      opacity: 0.72,
    }),
  );
  deckOverlay.rotation.x = -Math.PI / 2;
  deckOverlay.position.y = 0.004;
  scene.add(deckOverlay);

  // Selective Emissive Bloom
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(
    new THREE.Vector2(WIDTH, HEIGHT),
    0.46,
    0.34,
    0.78,
  );
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // Shared materials
  const materials = {
    chassis: new THREE.MeshStandardMaterial({
      color: PALETTE.chassis,
      map: textures.alumMap,
      bumpMap: textures.alumBumpMap,
      bumpScale: 0.012,
      roughness: 0.42,
      metalness: 0.78,
    }),
    aluminum: new THREE.MeshStandardMaterial({
      color: PALETTE.aluminum,
      map: textures.alumMap,
      bumpMap: textures.alumBumpMap,
      bumpScale: 0.015,
      roughness: 0.3,
      metalness: 0.88,
    }),
    acrylic: new THREE.MeshPhysicalMaterial({
      color: 0x121b2d,
      roughness: 0.14,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 0.78,
    }),
    cobaltGlow: new THREE.MeshStandardMaterial({
      color: PALETTE.cobalt,
      emissive: PALETTE.cobalt,
      emissiveIntensity: 1.75,
      roughness: 0.25,
    }),
    iceGlow: new THREE.MeshStandardMaterial({
      color: PALETTE.ice,
      emissive: PALETTE.ice,
      emissiveIntensity: 1.55,
      roughness: 0.2,
    }),
    mintGlow: new THREE.MeshStandardMaterial({
      color: PALETTE.mint,
      emissive: PALETTE.mint,
      emissiveIntensity: 1.65,
      roughness: 0.2,
    }),
  };

  return {
    renderer,
    scene,
    camera,
    composer,
    materials,
    textures,
  };
}
