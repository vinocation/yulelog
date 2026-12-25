import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { seededRandom } from './persona';
import {
  foliageFrag,
  foliageVert,
  frostFrag,
  frostVert,
  glintFrag,
  glintVert,
  ribbonFrag,
  ribbonVert,
  starFlareFrag,
  starFlareVert,
} from './shaders';
import { getGiftThemeColors, getThemedIconSrc, THEMES } from './themes';
import type { EffectsState, GiftItem, PickResult, ThemeKey, TreeData } from './types';

interface FoliageUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTime: THREE.IUniform<number>;
  uPixelRatio: THREE.IUniform<number>;
  uReveal: THREE.IUniform<number>;
  uPulse: THREE.IUniform<number>;
  uColBottom: THREE.IUniform<THREE.Color>;
  uColMid: THREE.IUniform<THREE.Color>;
  uColTop: THREE.IUniform<THREE.Color>;
}

interface FrostUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTime: THREE.IUniform<number>;
  uPixelRatio: THREE.IUniform<number>;
  uReveal: THREE.IUniform<number>;
  uPulse: THREE.IUniform<number>;
  uColFrost: THREE.IUniform<THREE.Color>;
}

interface GlintUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTime: THREE.IUniform<number>;
  uPixelRatio: THREE.IUniform<number>;
  uReveal: THREE.IUniform<number>;
  uPulse: THREE.IUniform<number>;
  uColGlint: THREE.IUniform<THREE.Color>;
}

interface RibbonUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTime: THREE.IUniform<number>;
  uReveal: THREE.IUniform<number>;
  uPulse: THREE.IUniform<number>;
  uColRibbon: THREE.IUniform<THREE.Color>;
}

interface StarFlareUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTime: THREE.IUniform<number>;
  uColAccent: THREE.IUniform<THREE.Color>;
  uBoost: THREE.IUniform<number>;
}

interface GiftEntry {
  readonly idx: number;
  readonly grp: THREE.Group;
  readonly lidPivot: THREE.Group;
  readonly faceMat: THREE.MeshStandardMaterial;
  readonly wrapMat: THREE.MeshStandardMaterial;
  readonly ribMat: THREE.MeshStandardMaterial;
  readonly rimMat: THREE.LineBasicMaterial;
  readonly localAzimuth: number;
  readonly baseY: number;
  readonly cubeHeight: number;
  openP: number;
  hoverP: number;
  readonly data: GiftItem;
}

interface FairyLightEntry {
  readonly halo: THREE.Sprite;
  readonly phase: number;
  readonly speed: number;
}

interface FireworkEntry {
  readonly pts: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  readonly vel: THREE.Vector3[];
  life: number;
  readonly maxLife: number;
}

interface BaubleAnchor {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly tierU: number;
}

interface FrondTransform {
  readonly matrix: THREE.Matrix4;
  readonly u: number;
  readonly outer: boolean;
}

interface SceneThemeColors {
  readonly bottom: THREE.Color;
  readonly mid: THREE.Color;
  readonly top: THREE.Color;
  readonly leafBase: THREE.Color;
  readonly leafEmissive: THREE.Color;
  readonly glint: THREE.Color;
  readonly frost: THREE.Color;
  readonly ribbon: THREE.Color;
  readonly baubleA: THREE.Color;
  readonly baubleB: THREE.Color;
  readonly bokeh: THREE.Color;
  readonly floor: THREE.Color;
  readonly halo: THREE.Color;
  readonly core: THREE.Color;
}

const sceneThemeCache = new Map<ThemeKey, SceneThemeColors>();

function getSceneTheme(key: ThemeKey): SceneThemeColors {
  const cached = sceneThemeCache.get(key);
  if (cached) return cached;
  const raw = THEMES[key];
  const resolved: SceneThemeColors = {
    bottom: new THREE.Color(raw.bottom),
    mid: new THREE.Color(raw.mid),
    top: new THREE.Color(raw.top),
    leafBase: new THREE.Color(raw.leafBase),
    leafEmissive: new THREE.Color(raw.leafEmissive),
    glint: new THREE.Color(raw.glint),
    frost: new THREE.Color(raw.frost),
    ribbon: new THREE.Color(raw.ribbon),
    baubleA: new THREE.Color(raw.baubleA),
    baubleB: new THREE.Color(raw.baubleB),
    bokeh: new THREE.Color(raw.bokeh),
    floor: new THREE.Color(raw.floor),
    halo: new THREE.Color(raw.halo),
    core: new THREE.Color(raw.core),
  };
  sceneThemeCache.set(key, resolved);
  return resolved;
}

const IGNITE_DURATION = 1.25;
const DESKTOP_NEEDLE_COUNT = 90_000;
const MOBILE_NEEDLE_COUNT = 45_000;

function createSoftDiscTexture(
  inner = 'rgba(255,255,255,0.9)',
  outer = 'rgba(255,255,255,0)',
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, inner);
    g.addColorStop(0.45, 'rgba(255,244,225,0.28)');
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(c);
}

function createBokehTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    g.addColorStop(0, 'rgba(255,255,255,0.24)');
    g.addColorStop(0.72, 'rgba(255,255,255,0.16)');
    g.addColorStop(0.88, 'rgba(255,255,255,0.34)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(c);
}

function createGiftFaceTexture(
  gift: GiftItem,
  idx: number,
  themeKey: ThemeKey,
  onLoaded?: () => void,
): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');

  const { wrap, ribbon } = getGiftThemeColors(idx, themeKey);
  const iconSrc = getThemedIconSrc(gift, themeKey);

  const drawBase = (img: HTMLImageElement | null): void => {
    if (!ctx) return;
    const bg = ctx.createLinearGradient(0, 0, S, S);
    bg.addColorStop(0, wrap);
    bg.addColorStop(1, '#09080f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, S, S);

    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(0, 0, S, S * 0.46);

    ctx.fillStyle = ribbon;
    ctx.globalAlpha = 0.86;
    ctx.fillRect(S / 2 - 13, 0, 26, S);
    ctx.fillRect(0, S / 2 - 13, S, 26);
    ctx.globalAlpha = 1.0;

    ctx.strokeStyle = 'rgba(255, 244, 214, 0.32)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, S - 8, S - 8);

    const pad = 40;
    const size = S - pad * 2;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad, pad, size, size, 28);
    ctx.fillStyle = 'rgba(10, 9, 16, 0.95)';
    ctx.shadowColor = 'rgba(0,0,0,0.68)';
    ctx.shadowBlur = 18;
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad + 5, pad + 5, size - 10, size - 10, 23);
    ctx.clip();

    if (img) {
      const inset = pad + 8;
      const box = size - 16;
      const aspect = img.width / Math.max(1, img.height);
      let dw = box;
      let dh = box;
      if (aspect > 1) dh = box / aspect;
      else dw = box * aspect;
      ctx.drawImage(img, inset + (box - dw) / 2, inset + (box - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = '#f7f2ea';
      ctx.font = '700 62px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((gift.name || 'AI').slice(0, 2).toUpperCase(), S / 2, S / 2 + 4);
    }
    ctx.restore();

    ctx.strokeStyle = ribbon;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(pad, pad, size, size, 28);
    ctx.stroke();
  };

  drawBase(null);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  if (iconSrc) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      drawBase(img);
      tex.needsUpdate = true;
      onLoaded?.();
    };
    img.src = iconSrc;
  }

  return tex;
}

function createFeatheredSprigGeometry(): THREE.BufferGeometry {
  const shootSpecs: readonly (readonly [number, number, number, number, number])[] = [
    [0.036, 0.64, 0.0, 0.0, 0.0],
    [0.03, 0.44, 0.42, 0.05, 0.14],
    [0.03, 0.44, -0.42, 0.05, 0.14],
    [0.024, 0.32, 0.64, -0.04, 0.3],
    [0.024, 0.32, -0.64, -0.04, 0.3],
  ];
  const positions: number[] = [];
  const normals: number[] = [];
  const mat = new THREE.Matrix4();
  const rot = new THREE.Euler();
  const q = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3(1.15, 0.58, 1.0);
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const nMat = new THREE.Matrix3();

  for (const [r, len, yaw, pitch, oz] of shootSpecs) {
    const g = new THREE.ConeGeometry(r, len, 5, 1, true).toNonIndexed();
    g.rotateX(Math.PI * 0.5);
    g.translate(0, 0, len * 0.5);
    rot.set(pitch, yaw, 0, 'YXZ');
    q.setFromEuler(rot);
    pos.set(0, 0, oz);
    mat.compose(pos, q, scl);
    nMat.getNormalMatrix(mat);

    const pAttr = g.attributes.position;
    const nAttr = g.attributes.normal;
    if (pAttr && nAttr) {
      for (let i = 0; i < pAttr.count; i++) {
        v.fromBufferAttribute(pAttr, i).applyMatrix4(mat);
        n.fromBufferAttribute(nAttr, i).applyMatrix3(nMat).normalize();
        positions.push(v.x, v.y, v.z);
        normals.push(n.x, n.y, n.z);
      }
    }
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return merged;
}

export interface StepInput {
  readonly dt: number;
  readonly elapsed: number;
  readonly hidden: boolean;
  readonly activeGift: number;
  readonly effectiveHover: number;
  readonly hoveredTopper: boolean;
  readonly mouseNorm: { readonly x: number; readonly y: number };
  readonly effects: EffectsState;
}

export class YulelogScene {
  private readonly hostEl: HTMLElement;
  private readonly heroRightEl: HTMLElement | null;
  private readonly prefersReducedMotion: boolean;

  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly controls: OrbitControls;
  private readonly treeRoot: THREE.Group;

  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2(-9, -9);
  private readonly projVec = new THREE.Vector3();

  private currentTheme: ThemeKey = 'twin-gold';
  private igniteElapsed: number;
  private starPulse = -1;
  private targetTreeRotY: number | null = null;
  private smoothParallax = { x: 0, y: 0 };
  private nextFireworkTimer = 0.9;

  private foliageUniforms: FoliageUniforms | null = null;
  private frostUniforms: FrostUniforms | null = null;
  private glintUniforms: GlintUniforms | null = null;
  private ribbonUniforms: RibbonUniforms | null = null;
  private starFlareUniforms: StarFlareUniforms | null = null;

  private floorPoolMat: THREE.MeshBasicMaterial | null = null;
  private floorDustMat: THREE.PointsMaterial | null = null;
  private floorRingMats: THREE.MeshBasicMaterial[] = [];
  private coreConeMat: THREE.MeshStandardMaterial | null = null;
  private bokehMat: THREE.PointsMaterial | null = null;
  private frondLeafMat: THREE.MeshStandardMaterial | null = null;
  private baubleMats: THREE.MeshStandardMaterial[] = [];
  private frondMesh: THREE.InstancedMesh | null = null;
  private frondTiers: number[] = [];
  private frondOuters: boolean[] = [];

  private snowPoints: THREE.Points | null = null;
  private snowSpeeds: Float32Array | null = null;
  private bokehPoints: THREE.Points | null = null;
  private lightsGroup: THREE.Group | null = null;
  private haloGroup: THREE.Group | null = null;
  private giftsGroup: THREE.Group | null = null;
  private topperGroup: THREE.Group | null = null;
  private topperCrystalMat: THREE.MeshStandardMaterial | null = null;
  private topperCrystalMesh: THREE.Mesh | null = null;
  private topperWireMat: THREE.LineBasicMaterial | null = null;
  private topperWireMesh: THREE.LineSegments | null = null;

  private giftEntries: GiftEntry[] = [];
  private giftHitMeshes: THREE.Mesh[] = [];
  private topperHitMeshes: THREE.Object3D[] = [];
  private fairyLights: FairyLightEntry[] = [];
  private fireworks: FireworkEntry[] = [];

  constructor(options: {
    hostEl: HTMLElement;
    heroRightEl: HTMLElement | null;
    prefersReducedMotion: boolean;
  }) {
    this.hostEl = options.hostEl;
    this.heroRightEl = options.heroRightEl;
    this.prefersReducedMotion = options.prefersReducedMotion;
    this.igniteElapsed = options.prefersReducedMotion ? IGNITE_DURATION : 0;

    this.scene = new THREE.Scene();

    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 800;
    this.camera = new THREE.PerspectiveCamera(34.5, w / h, 0.1, 100);
    this.camera.position.set(0, 7.65, 11.65);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.24;
    this.hostEl.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.055;
    this.controls.target.set(0, 2.38, 0);
    this.controls.minDistance = 6.8;
    this.controls.maxDistance = 17.5;
    this.controls.maxPolarAngle = Math.PI * 0.56;
    this.controls.minPolarAngle = Math.PI * 0.16;
    this.controls.enablePan = false;
    this.applyCameraFraming();
    this.controls.update();

    this.scene.add(new THREE.HemisphereLight(0xfff6ea, 0x162420, 1.65));
    const key = new THREE.DirectionalLight(0xffefd6, 2.15);
    key.position.set(4.8, 9.5, 7.6);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0xb2dcff, 1.25);
    rim.position.set(-5.8, 5.4, -4.8);
    this.scene.add(rim);
    const crownLight = new THREE.PointLight(0xffe9b5, 1.9, 9.5, 1.8);
    crownLight.position.set(0, 5.4, 1.0);
    this.scene.add(crownLight);

    this.treeRoot = new THREE.Group();
    this.scene.add(this.treeRoot);
  }

  public get domElement(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  public get giftCount(): number {
    return this.giftEntries.length;
  }

  public getGiftData(idx: number): GiftItem | undefined {
    return this.giftEntries[idx]?.data;
  }

  public clearTargetRotation(): void {
    this.targetTreeRotY = null;
  }

  public applyCameraFraming(): void {
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 800;

    this.camera.aspect = w / h;
    if (w > 980) {
      let targetCenterX = w * 0.695;
      if (this.heroRightEl) {
        const r = this.heroRightEl.getBoundingClientRect();
        if (r.width > 120) targetCenterX = r.left + r.width * 0.5;
      }
      const offsetX = Math.round(w * 0.5 - targetCenterX);
      const offsetY = Math.round(h * 0.035);
      this.camera.setViewOffset(w, h, offsetX, offsetY, w, h);
    } else {
      this.camera.setViewOffset(w, h, 0, Math.round(h * 0.14), w, h);
    }
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  public buildLivingPineTree(treeData: TreeData, effects: EffectsState): void {
    while (this.treeRoot.children.length) {
      const child = this.treeRoot.children[0];
      if (child) this.treeRoot.remove(child);
    }
    if (this.snowPoints) {
      this.scene.remove(this.snowPoints);
      this.snowPoints = null;
      this.snowSpeeds = null;
    }
    if (this.bokehPoints) {
      this.scene.remove(this.bokehPoints);
      this.bokehPoints = null;
    }

    this.giftEntries = [];
    this.giftHitMeshes = [];
    this.topperHitMeshes = [];
    this.fairyLights = [];
    this.baubleMats = [];
    this.floorRingMats = [];
    this.igniteElapsed = this.prefersReducedMotion ? IGNITE_DURATION : 0;

    const rand = seededRandom(20261225);
    const theme = getSceneTheme(this.currentTheme);
    const glowTex = createSoftDiscTexture();
    const shadowTex = createSoftDiscTexture('rgba(0,0,0,0.68)', 'rgba(0,0,0,0)');

    // 0. Background Cinema Bokeh Depth Orbs
    const bokehCount = 190;
    const bPos = new Float32Array(bokehCount * 3);
    for (let i = 0; i < bokehCount; i++) {
      bPos[i * 3] = (rand() - 0.5) * 19.0;
      bPos[i * 3 + 1] = 0.2 + rand() * 8.4;
      bPos[i * 3 + 2] = -3.4 - rand() * 5.2;
    }
    const bokehGeo = new THREE.BufferGeometry();
    bokehGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
    this.bokehMat = new THREE.PointsMaterial({
      size: 0.46,
      map: createBokehTexture(),
      color: theme.bokeh.clone(),
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.bokehPoints = new THREE.Points(bokehGeo, this.bokehMat);
    this.scene.add(this.bokehPoints);

    // 1. Reflective Ice-Floor Light Pool, Architectural Rings & Stardust
    this.floorPoolMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      color: theme.floor.clone(),
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const floorPool = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 8.6), this.floorPoolMat);
    floorPool.rotation.x = -Math.PI / 2;
    floorPool.position.y = 0.01;
    this.treeRoot.add(floorPool);

    [1.74, 2.28, 2.86].forEach((rad, i) => {
      const rMat = new THREE.MeshBasicMaterial({
        color: theme.halo.clone(),
        transparent: true,
        opacity: i === 1 ? 0.24 : 0.13,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(rad - 0.012, rad + 0.012, 96), rMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.016;
      this.treeRoot.add(ring);
      this.floorRingMats.push(rMat);
    });

    const dustCount = 2200;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const r = Math.pow(rand(), 0.72) * 3.7;
      const a = rand() * Math.PI * 2;
      dustPos[i * 3] = Math.cos(a) * r;
      dustPos[i * 3 + 1] = 0.02 + rand() * 0.05;
      dustPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    this.floorDustMat = new THREE.PointsMaterial({
      size: 0.036,
      map: glowTex,
      color: theme.glint.clone(),
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.treeRoot.add(new THREE.Points(dustGeo, this.floorDustMat));

    // 2. Sculpted Deep Forest Occlusion Core + 30-Tier Instanced 5-Shoot 3D Pine Sprigs
    this.coreConeMat = new THREE.MeshStandardMaterial({
      color: theme.core.clone(),
      emissive: theme.leafEmissive.clone(),
      emissiveIntensity: 0.28,
      roughness: 0.95,
      metalness: 0.02,
    });
    const coreCone = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 1.18, 4.38, 18), this.coreConeMat);
    coreCone.position.y = 2.66;
    this.treeRoot.add(coreCone);

    const sprigGeo = createFeatheredSprigGeometry();
    this.frondLeafMat = new THREE.MeshStandardMaterial({
      color: theme.leafBase.clone(),
      emissive: theme.leafEmissive.clone(),
      emissiveIntensity: 0.42,
      roughness: 0.62,
      metalness: 0.06,
      side: THREE.DoubleSide,
    });

    const frondTransforms: FrondTransform[] = [];
    const dummy = new THREE.Object3D();
    const FROND_TIERS = 30;
    for (let tier = 0; tier < FROND_TIERS; tier++) {
      const u = tier / (FROND_TIERS - 1);
      const yBase = 0.48 + u * 4.54;
      const maxR = THREE.MathUtils.lerp(2.16, 0.16, Math.pow(u, 0.87));
      const boughs = Math.round(THREE.MathUtils.lerp(28, 9, u));

      for (let b = 0; b < boughs; b++) {
        const baseAngle = (b / boughs) * Math.PI * 2 + tier * 0.47 + (rand() - 0.5) * 0.12;
        const layers = u < 0.8 ? 2 : 1;
        for (let layer = 0; layer < layers; layer++) {
          const isInner = layer === 0 && layers === 2;
          const subCount = isInner ? 1 : u < 0.72 ? 2 : 1;
          for (let s = 0; s < subCount; s++) {
            const fanOffset = subCount === 2 ? (s === 0 ? -0.14 : 0.14) : (rand() - 0.5) * 0.1;
            const angle = baseAngle + fanOffset;
            const rStart = maxR * (isInner ? 0.18 + rand() * 0.16 : 0.46 + rand() * 0.18);
            const y = yBase + (isInner ? 0.05 : -0.04) * (1 - u * 0.45) + (rand() - 0.5) * 0.05;
            const sLen =
              THREE.MathUtils.lerp(1.42, 0.34, Math.pow(u, 0.82)) *
              (isInner ? 0.96 : 1.06) *
              (0.88 + rand() * 0.22);
            const sWid =
              THREE.MathUtils.lerp(0.92, 0.34, u) *
              (isInner ? 1.04 : 0.9) *
              (0.86 + rand() * 0.24);

            dummy.position.set(Math.cos(angle) * rStart, y, Math.sin(angle) * rStart);
            dummy.rotation.set(0, Math.atan2(Math.cos(angle), Math.sin(angle)), 0);
            dummy.rotateX(
              THREE.MathUtils.lerp(isInner ? 0.26 : 0.36, 0.12, u) + (rand() - 0.5) * 0.14,
            );
            dummy.rotateZ((rand() - 0.5) * 0.28);
            dummy.scale.set(sWid, sWid * 0.85, sLen);
            dummy.updateMatrix();
            frondTransforms.push({ matrix: dummy.matrix.clone(), u, outer: !isInner });
          }
        }
      }
    }

    this.frondMesh = new THREE.InstancedMesh(sprigGeo, this.frondLeafMat, frondTransforms.length);
    const instColor = new THREE.Color();
    this.frondTiers = [];
    this.frondOuters = [];
    frondTransforms.forEach((ft, i) => {
      this.frondMesh!.setMatrixAt(i, ft.matrix);
      if (ft.u < 0.52) {
        instColor.copy(theme.bottom).lerp(theme.mid, ft.u / 0.52);
      } else {
        instColor.copy(theme.mid).lerp(theme.top, ((ft.u - 0.52) / 0.48) * 0.65);
      }
      instColor.offsetHSL(0, 0.04, (ft.outer ? 0.05 : -0.07) + (rand() - 0.5) * 0.06);
      this.frondMesh!.setColorAt(i, instColor);
      this.frondTiers.push(ft.u);
      this.frondOuters.push(ft.outer);
    });
    this.frondMesh.instanceMatrix.needsUpdate = true;
    if (this.frondMesh.instanceColor) this.frondMesh.instanceColor.needsUpdate = true;
    this.treeRoot.add(this.frondMesh);

    // 3. Herringbone Pine Needles + Frost Crown Layer (responsive count for fast mobile startup)
    const needleCount =
      (window.innerWidth || 1280) <= 980 ? MOBILE_NEEDLE_COUNT : DESKTOP_NEEDLE_COUNT;
    const nPos = new Float32Array(needleCount * 3);
    const nHeight = new Float32Array(needleCount);
    const nRadial = new Float32Array(needleCount);
    const nSize = new Float32Array(needleCount);
    const nPhase = new Float32Array(needleCount);
    const nTip = new Float32Array(needleCount);

    const TIERS = 26;
    const glintPositions: number[] = [];
    const glintHeights: number[] = [];
    const frostPositions: number[] = [];
    const frostHeights: number[] = [];
    const baubleAnchors: BaubleAnchor[] = [];
    let ptr = 0;

    for (let tier = 0; tier < TIERS; tier++) {
      const tierU = tier / (TIERS - 1);
      const tierY = 0.46 + tierU * 4.58;
      const boughCount = Math.round(THREE.MathUtils.lerp(18, 8, tierU));
      const maxReach = THREE.MathUtils.lerp(2.3, 0.2, Math.pow(tierU, 0.87));
      const tierNeedles = Math.round((needleCount / TIERS) * THREE.MathUtils.lerp(1.58, 0.44, tierU));

      for (let b = 0; b < boughCount; b++) {
        const bAngle = (b / boughCount) * Math.PI * 2 + tier * 0.43 + (rand() - 0.5) * 0.11;
        const bLen = maxReach * (0.89 + rand() * 0.18);
        const droop = THREE.MathUtils.lerp(0.36, 0.05, tierU);
        const perBough = Math.max(28, Math.floor(tierNeedles / boughCount));

        if (rand() < 0.82) {
          const gt = 0.74 + rand() * 0.26;
          const gr = bLen * gt;
          const gy = tierY - droop * gt * gt + (rand() - 0.5) * 0.05;
          glintPositions.push(Math.cos(bAngle) * gr, gy, Math.sin(bAngle) * gr);
          glintHeights.push(THREE.MathUtils.clamp((gy - 0.36) / 4.78, 0, 1));
        }
        if (tier < 18 && rand() < 0.52) {
          const gt = 0.44 + rand() * 0.3;
          const gr = bLen * gt;
          const gy = tierY - droop * gt * gt + 0.05;
          const ga = bAngle + (rand() - 0.5) * 0.18;
          glintPositions.push(Math.cos(ga) * gr, gy, Math.sin(ga) * gr);
          glintHeights.push(THREE.MathUtils.clamp((gy - 0.36) / 4.78, 0, 1));
        }

        if (tier >= 1 && tier <= 20 && b % 4 === tier % 4 && baubleAnchors.length < 34) {
          const bt = 0.84 + rand() * 0.14;
          const br = bLen * bt;
          const by = tierY - droop * bt * bt - 0.085;
          baubleAnchors.push({ x: Math.cos(bAngle) * br, y: by, z: Math.sin(bAngle) * br, tierU });
        }

        const cosB = Math.cos(bAngle);
        const sinB = Math.sin(bAngle);
        const perpX = -sinB;
        const perpZ = cosB;

        const frostSteps = Math.max(7, Math.round(THREE.MathUtils.lerp(28, 8, tierU)));
        for (let f = 0; f < frostSteps; f++) {
          const ft = 0.42 + rand() * 0.58;
          const fr = bLen * ft;
          const fy = tierY - droop * ft * ft + 0.032 + rand() * 0.036;
          const spread = (rand() - 0.5) * THREE.MathUtils.lerp(0.22, 0.05, tierU);
          frostPositions.push(cosB * fr + perpX * spread, fy, sinB * fr + perpZ * spread);
          frostHeights.push(THREE.MathUtils.clamp((fy - 0.36) / 4.78, 0, 1));
        }

        for (let k = 0; k < perBough && ptr < needleCount; k++) {
          const t = 0.14 + 0.86 * Math.pow(rand(), 0.72);
          const stemR = bLen * t;
          const stemY = tierY - droop * t * t;

          const side = k % 2 === 0 ? 1 : -1;
          const shootMax =
            THREE.MathUtils.lerp(0.38, 0.07, tierU) * (1.0 - 0.5 * t) * (0.42 + 0.58 * t);
          const shootU = Math.pow(rand(), 0.75);
          const lat = side * shootMax * shootU;
          const fwd = shootMax * shootU * 0.58;
          const bristleY =
            (rand() - 0.45) * THREE.MathUtils.lerp(0.13, 0.045, tierU) * (0.42 + 0.58 * shootU);

          const x = cosB * (stemR + fwd) + perpX * lat;
          const z = sinB * (stemR + fwd) + perpZ * lat;
          const y = Math.max(0.36, stemY + bristleY);

          nPos[ptr * 3] = x;
          nPos[ptr * 3 + 1] = y;
          nPos[ptr * 3 + 2] = z;
          nHeight[ptr] = THREE.MathUtils.clamp((y - 0.36) / 4.78, 0, 1);
          nRadial[ptr] = THREE.MathUtils.clamp(t * 0.78 + shootU * 0.22, 0, 1);
          nSize[ptr] = 0.46 + rand() * 0.68;
          nPhase[ptr] = rand() * Math.PI * 2;
          nTip[ptr] = t > 0.78 || shootU > 0.78 ? 1.0 : 0.0;
          ptr++;
        }
      }
    }

    while (ptr < needleCount) {
      const u = rand();
      const y = 0.5 + u * 4.56;
      const r = THREE.MathUtils.lerp(2.26, 0.18, Math.pow(u, 0.88)) * (0.94 + rand() * 0.09);
      const a = u * Math.PI * 2 * 6.5 + (ptr % 2) * Math.PI + (rand() - 0.5) * 0.14;
      nPos[ptr * 3] = Math.cos(a) * r;
      nPos[ptr * 3 + 1] = y;
      nPos[ptr * 3 + 2] = Math.sin(a) * r;
      nHeight[ptr] = u;
      nRadial[ptr] = 0.96;
      nSize[ptr] = 0.68 + rand() * 0.72;
      nPhase[ptr] = rand() * Math.PI * 2;
      nTip[ptr] = 1.0;
      ptr++;
    }

    const foliageGeo = new THREE.BufferGeometry();
    foliageGeo.setAttribute('position', new THREE.BufferAttribute(nPos, 3));
    foliageGeo.setAttribute('aHeight', new THREE.BufferAttribute(nHeight, 1));
    foliageGeo.setAttribute('aRadial', new THREE.BufferAttribute(nRadial, 1));
    foliageGeo.setAttribute('aSize', new THREE.BufferAttribute(nSize, 1));
    foliageGeo.setAttribute('aPhase', new THREE.BufferAttribute(nPhase, 1));
    foliageGeo.setAttribute('aTip', new THREE.BufferAttribute(nTip, 1));

    this.foliageUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uReveal: { value: this.prefersReducedMotion ? 1.0 : 0.0 },
      uPulse: { value: -1.0 },
      uColBottom: { value: theme.bottom.clone() },
      uColMid: { value: theme.mid.clone() },
      uColTop: { value: theme.top.clone() },
    };

    this.treeRoot.add(
      new THREE.Points(
        foliageGeo,
        new THREE.ShaderMaterial({
          vertexShader: foliageVert,
          fragmentShader: foliageFrag,
          uniforms: this.foliageUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.NormalBlending,
        }),
      ),
    );

    // 3b. Frost-Snow Crown Micro-Crystals
    const fCount = frostPositions.length / 3;
    const fSizes = new Float32Array(fCount);
    const fPhases = new Float32Array(fCount);
    for (let i = 0; i < fCount; i++) {
      fSizes[i] = 0.48 + rand() * 0.72;
      fPhases[i] = rand();
    }
    const frostGeo = new THREE.BufferGeometry();
    frostGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(frostPositions), 3));
    frostGeo.setAttribute('aHeight', new THREE.BufferAttribute(new Float32Array(frostHeights), 1));
    frostGeo.setAttribute('aSize', new THREE.BufferAttribute(fSizes, 1));
    frostGeo.setAttribute('aPhase', new THREE.BufferAttribute(fPhases, 1));

    this.frostUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uReveal: { value: this.prefersReducedMotion ? 1.0 : 0.0 },
      uPulse: { value: -1.0 },
      uColFrost: { value: theme.frost.clone() },
    };
    this.treeRoot.add(
      new THREE.Points(
        frostGeo,
        new THREE.ShaderMaterial({
          vertexShader: frostVert,
          fragmentShader: frostFrag,
          uniforms: this.frostUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
    );

    // 4. Razor-Sharp 4-Point Anamorphic Starburst Glints
    const gCount = glintPositions.length / 3;
    const gSize = new Float32Array(gCount);
    const gPhase = new Float32Array(gCount);
    for (let i = 0; i < gCount; i++) {
      gSize[i] = 0.68 + rand() * 1.32;
      gPhase[i] = rand();
    }
    const glintGeo = new THREE.BufferGeometry();
    glintGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(glintPositions), 3));
    glintGeo.setAttribute('aSize', new THREE.BufferAttribute(gSize, 1));
    glintGeo.setAttribute('aPhase', new THREE.BufferAttribute(gPhase, 1));
    glintGeo.setAttribute('aHeight', new THREE.BufferAttribute(new Float32Array(glintHeights), 1));

    this.glintUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uReveal: { value: this.prefersReducedMotion ? 1.0 : 0.0 },
      uPulse: { value: -1.0 },
      uColGlint: { value: theme.glint.clone() },
    };
    this.treeRoot.add(
      new THREE.Points(
        glintGeo,
        new THREE.ShaderMaterial({
          vertexShader: glintVert,
          fragmentShader: glintFrag,
          uniforms: this.glintUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
    );

    // 4b. 3D Luminous Flowing Spiral Garland Ribbon
    const ribPts: THREE.Vector3[] = [];
    const ribSegments = 160;
    for (let i = 0; i <= ribSegments; i++) {
      const u = i / ribSegments;
      const y = 0.56 + u * 4.44;
      const r =
        THREE.MathUtils.lerp(2.32, 0.24, Math.pow(u, 0.88)) + Math.sin(u * Math.PI * 12) * 0.04;
      const a = u * Math.PI * 2 * 5.25;
      ribPts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    const ribCurve = new THREE.CatmullRomCurve3(ribPts);
    const ribGeo = new THREE.TubeGeometry(ribCurve, 240, 0.015, 8, false);
    this.ribbonUniforms = {
      uTime: { value: 0 },
      uReveal: { value: this.prefersReducedMotion ? 1.0 : 0.0 },
      uPulse: { value: -1.0 },
      uColRibbon: { value: theme.ribbon.clone() },
    };
    this.treeRoot.add(
      new THREE.Mesh(
        ribGeo,
        new THREE.ShaderMaterial({
          vertexShader: ribbonVert,
          fragmentShader: ribbonFrag,
          uniforms: this.ribbonUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
    );

    // 4c. Specular Glass & Metallic Baubles
    const baubleMatA = new THREE.MeshStandardMaterial({
      color: theme.baubleA.clone(),
      emissive: theme.baubleA.clone(),
      emissiveIntensity: 0.26,
      metalness: 0.82,
      roughness: 0.14,
    });
    const baubleMatB = new THREE.MeshStandardMaterial({
      color: theme.baubleB.clone(),
      emissive: theme.baubleB.clone(),
      emissiveIntensity: 0.22,
      metalness: 0.78,
      roughness: 0.16,
    });
    this.baubleMats = [baubleMatA, baubleMatB];

    const baubleGeo = new THREE.SphereGeometry(0.068, 16, 16);
    const capGeo = new THREE.CylinderGeometry(0.018, 0.022, 0.03, 8);
    const capMat = new THREE.MeshStandardMaterial({
      color: 0xf7e1a0,
      metalness: 0.9,
      roughness: 0.2,
    });

    baubleAnchors.forEach((anc, i) => {
      const scale = THREE.MathUtils.lerp(1.12, 0.72, anc.tierU);
      const orb = new THREE.Mesh(baubleGeo, i % 2 === 0 ? baubleMatA : baubleMatB);
      orb.position.set(anc.x, anc.y, anc.z);
      orb.scale.setScalar(scale);
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.y = 0.072;
      orb.add(cap);
      this.treeRoot.add(orb);
    });

    // 5. Hero Faceted Crystal Star Topper + Anamorphic Cross-Flare (Clickable!)
    this.topperGroup = new THREE.Group();
    this.topperGroup.position.set(0, 5.34, 0);

    const crystalGeo = new THREE.OctahedronGeometry(0.22, 0);
    this.topperCrystalMat = new THREE.MeshStandardMaterial({
      color: 0xfff8e6,
      emissive: theme.halo.clone(),
      emissiveIntensity: 0.95,
      metalness: 0.85,
      roughness: 0.08,
    });
    this.topperCrystalMesh = new THREE.Mesh(crystalGeo, this.topperCrystalMat);
    this.topperCrystalMesh.scale.set(0.82, 1.38, 0.82);
    this.topperGroup.add(this.topperCrystalMesh);

    const crossCrystal = new THREE.Mesh(crystalGeo, this.topperCrystalMat);
    crossCrystal.scale.set(1.32, 0.56, 0.56);
    this.topperGroup.add(crossCrystal);

    const crossCrystalZ = new THREE.Mesh(crystalGeo, this.topperCrystalMat);
    crossCrystalZ.scale.set(0.56, 0.56, 1.32);
    this.topperGroup.add(crossCrystalZ);

    this.topperWireMat = new THREE.LineBasicMaterial({
      color: theme.glint.clone(),
      transparent: true,
      opacity: 0.55,
    });
    this.topperWireMesh = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.32, 0)),
      this.topperWireMat,
    );
    this.topperWireMesh.scale.set(1.0, 1.26, 1.0);
    this.topperGroup.add(this.topperWireMesh);

    this.starFlareUniforms = {
      uTime: { value: 0 },
      uColAccent: { value: theme.halo.clone() },
      uBoost: { value: 0.0 },
    };
    const flareQuad = new THREE.Mesh(
      new THREE.PlaneGeometry(2.35, 2.35),
      new THREE.ShaderMaterial({
        vertexShader: starFlareVert,
        fragmentShader: starFlareFrag,
        uniforms: this.starFlareUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    flareQuad.name = 'star-flare-billboard';
    this.topperGroup.add(flareQuad);

    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.76, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    this.topperGroup.add(hitSphere);
    this.topperHitMeshes.push(hitSphere, this.topperCrystalMesh, crossCrystal, crossCrystalZ);
    this.treeRoot.add(this.topperGroup);

    // 6. Effect Layer: Seamless Full-Sky Snow
    const snowCount = 720;
    const sPos = new Float32Array(snowCount * 3);
    const sSpd = new Float32Array(snowCount);
    for (let i = 0; i < snowCount; i++) {
      sPos[i * 3] = (rand() - 0.5) * 18.0;
      sPos[i * 3 + 1] = rand() * 9.0;
      sPos[i * 3 + 2] = (rand() - 0.5) * 11.0;
      sSpd[i] = 0.22 + rand() * 0.4;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    this.snowSpeeds = sSpd;
    this.snowPoints = new THREE.Points(
      snowGeo,
      new THREE.PointsMaterial({
        size: 0.056,
        map: glowTex,
        color: 0xffffff,
        transparent: true,
        opacity: 0.74,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.scene.add(this.snowPoints);

    // 7. Effect Layer: AI-Partner Fairy Lights
    this.lightsGroup = new THREE.Group();
    const tools = treeData.stats.tools.length
      ? treeData.stats.tools
      : [{ name: 'AI', sessions: 100, color: '#E2BC6B' }];
    const bulbGeo = new THREE.SphereGeometry(0.03, 8, 8);
    for (let i = 0; i < 112; i++) {
      const u = i / 111;
      const y = 0.56 + u * 4.4;
      const r = THREE.MathUtils.lerp(2.26, 0.2, Math.pow(u, 0.89));
      const a = u * Math.PI * 2 * 6.4 + (rand() - 0.5) * 0.16;
      const tool = tools[i % tools.length];
      const col = tool?.color || '#E2BC6B';

      const bulb = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: col }));
      bulb.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      this.lightsGroup.add(bulb);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: col,
          transparent: true,
          opacity: 0.48,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      halo.position.copy(bulb.position);
      halo.scale.set(0.22, 0.22, 1);
      this.lightsGroup.add(halo);
      this.fairyLights.push({ halo, phase: rand() * Math.PI * 2, speed: 1.4 + rand() * 1.6 });
    }
    this.treeRoot.add(this.lightsGroup);

    // 8. Effect Layer: Dual Fine Orbital Stardust Halo Ribbons
    this.haloGroup = new THREE.Group();
    for (let strand = 0; strand < 2; strand++) {
      const hPts: number[] = [];
      const N = 500;
      for (let i = 0; i < N; i++) {
        const u = i / (N - 1);
        const y = 0.45 + u * 4.78;
        const r = THREE.MathUtils.lerp(2.6, 0.4, Math.pow(u, 0.88));
        const a = u * Math.PI * 2 * 3.5 + strand * Math.PI;
        hPts.push(
          Math.cos(a) * r + (rand() - 0.5) * 0.03,
          y + (rand() - 0.5) * 0.03,
          Math.sin(a) * r + (rand() - 0.5) * 0.03,
        );
      }
      const hGeo = new THREE.BufferGeometry();
      hGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(hPts), 3));
      this.haloGroup.add(
        new THREE.Points(
          hGeo,
          new THREE.PointsMaterial({
            size: 0.044,
            map: glowTex,
            color: theme.halo.clone(),
            transparent: true,
            opacity: 0.68,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
        ),
      );
    }
    this.treeRoot.add(this.haloGroup);

    // 9. Theme-Unified Icon-Faced Gift Cubes
    this.giftsGroup = new THREE.Group();
    const gifts = treeData.gifts;
    gifts.forEach((g, idx) => {
      const isLarge = g.size === 'large';
      const w = isLarge ? 0.54 : g.size === 'medium' ? 0.46 : 0.4;
      const h = w;

      const angle = (idx / Math.max(1, gifts.length)) * Math.PI * 2 + 0.32;
      const radius = isLarge ? 2.08 : 2.48;
      const { wrap, ribbon } = getGiftThemeColors(idx, this.currentTheme);

      const grp = new THREE.Group();
      grp.position.set(Math.cos(angle) * radius, 0.04, Math.sin(angle) * radius);
      grp.rotation.y = Math.atan2(grp.position.x, grp.position.z);

      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(w * 1.75, w * 1.75),
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        }),
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = -0.022;
      grp.add(shadow);

      const faceTex = createGiftFaceTexture(g, idx, this.currentTheme);
      const faceMat = new THREE.MeshStandardMaterial({
        map: faceTex,
        roughness: 0.3,
        metalness: 0.16,
      });
      const wrapMat = new THREE.MeshStandardMaterial({
        color: wrap,
        roughness: 0.46,
        metalness: 0.14,
      });
      const ribMat = new THREE.MeshStandardMaterial({
        color: ribbon,
        roughness: 0.22,
        metalness: 0.68,
      });

      const bodyH = h * 0.8;
      const bodyMats = [faceMat, faceMat, wrapMat, wrapMat, faceMat, faceMat];
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, bodyH, w), bodyMats);
      body.position.y = bodyH / 2;
      grp.add(body);

      const rimMat = new THREE.LineBasicMaterial({
        color: ribbon,
        transparent: true,
        opacity: 0.32,
      });
      const rimEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.032, h + 0.032, w + 0.032)),
        rimMat,
      );
      rimEdges.position.y = h / 2;
      grp.add(rimEdges);

      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, bodyH, -w / 2);
      const lidH = h * 0.22;
      const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.035, lidH, w + 0.035), wrapMat);
      lid.position.set(0, lidH / 2, w / 2);
      lidPivot.add(lid);

      const lr1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.045, lidH + 0.008, w * 0.17), ribMat);
      lr1.position.set(0, lidH / 2, w / 2);
      lidPivot.add(lr1);
      const lr2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.17, lidH + 0.008, w + 0.045), ribMat);
      lr2.position.set(0, lidH / 2, w / 2);
      lidPivot.add(lr2);

      const bowS = w * 0.19;
      const loopGeo = new THREE.TorusGeometry(bowS, bowS * 0.26, 7, 14);
      const lL = new THREE.Mesh(loopGeo, ribMat);
      lL.position.set(-bowS * 0.82, lidH + bowS * 0.58, w / 2);
      lL.rotation.set(0.22, 0.35, 0.45);
      lidPivot.add(lL);
      const lR = new THREE.Mesh(loopGeo, ribMat);
      lR.position.set(bowS * 0.82, lidH + bowS * 0.58, w / 2);
      lR.rotation.set(0.22, -0.35, -0.45);
      lidPivot.add(lR);

      grp.add(lidPivot);

      grp.traverse((o) => {
        if (o instanceof THREE.Mesh && o !== shadow) {
          o.userData.giftIdx = idx;
          this.giftHitMeshes.push(o);
        }
      });
      this.giftsGroup!.add(grp);
      this.giftEntries.push({
        idx,
        grp,
        lidPivot,
        faceMat,
        wrapMat,
        ribMat,
        rimMat,
        localAzimuth: Math.atan2(grp.position.x, grp.position.z),
        baseY: 0.04,
        cubeHeight: h,
        openP: 0,
        hoverP: 0,
        data: g,
      });
    });
    this.treeRoot.add(this.giftsGroup);

    this.applyEffects(effects);
  }

  public applyTheme(themeKey: ThemeKey): void {
    this.currentTheme = themeKey;
    const t = getSceneTheme(themeKey);

    if (this.foliageUniforms) {
      this.foliageUniforms.uColBottom.value.copy(t.bottom);
      this.foliageUniforms.uColMid.value.copy(t.mid);
      this.foliageUniforms.uColTop.value.copy(t.top);
    }
    if (this.frostUniforms) this.frostUniforms.uColFrost.value.copy(t.frost);
    if (this.glintUniforms) this.glintUniforms.uColGlint.value.copy(t.glint);
    if (this.ribbonUniforms) this.ribbonUniforms.uColRibbon.value.copy(t.ribbon);
    if (this.starFlareUniforms) this.starFlareUniforms.uColAccent.value.copy(t.halo);
    if (this.topperCrystalMat) this.topperCrystalMat.emissive.copy(t.halo);
    if (this.topperWireMat) this.topperWireMat.color.copy(t.glint);

    const b0 = this.baubleMats[0];
    if (b0) {
      b0.color.copy(t.baubleA);
      b0.emissive.copy(t.baubleA);
    }
    const b1 = this.baubleMats[1];
    if (b1) {
      b1.color.copy(t.baubleB);
      b1.emissive.copy(t.baubleB);
    }
    if (this.bokehMat) this.bokehMat.color.copy(t.bokeh);
    if (this.floorPoolMat) this.floorPoolMat.color.copy(t.floor);
    if (this.floorDustMat) this.floorDustMat.color.copy(t.glint);
    for (const m of this.floorRingMats) m.color.copy(t.halo);

    if (this.coreConeMat) {
      this.coreConeMat.color.copy(t.core);
      this.coreConeMat.emissive.copy(t.leafEmissive);
    }
    if (this.frondLeafMat) {
      this.frondLeafMat.color.copy(t.leafBase);
      this.frondLeafMat.emissive.copy(t.leafEmissive);
    }
    if (this.frondMesh && this.frondTiers.length > 0) {
      const tmpCol = new THREE.Color();
      this.frondTiers.forEach((u, i) => {
        if (u < 0.52) tmpCol.copy(t.bottom).lerp(t.mid, u / 0.52);
        else tmpCol.copy(t.mid).lerp(t.top, ((u - 0.52) / 0.48) * 0.65);
        tmpCol.offsetHSL(0, 0.03, this.frondOuters[i] ? 0.04 : -0.06);
        this.frondMesh!.setColorAt(i, tmpCol);
      });
      if (this.frondMesh.instanceColor) this.frondMesh.instanceColor.needsUpdate = true;
    }
    if (this.haloGroup) {
      for (const child of this.haloGroup.children) {
        if (child instanceof THREE.Points && child.material instanceof THREE.PointsMaterial) {
          child.material.color.copy(t.halo);
        }
      }
    }

    for (const entry of this.giftEntries) {
      const { wrap, ribbon } = getGiftThemeColors(entry.idx, themeKey);
      entry.wrapMat.color.set(wrap);
      entry.ribMat.color.set(ribbon);
      entry.rimMat.color.set(ribbon);
      const oldMap = entry.faceMat.map;
      entry.faceMat.map = createGiftFaceTexture(entry.data, entry.idx, themeKey);
      entry.faceMat.needsUpdate = true;
      oldMap?.dispose();
    }
  }

  public applyEffects(effects: EffectsState): void {
    if (this.snowPoints) this.snowPoints.visible = effects.snow;
    if (this.lightsGroup) this.lightsGroup.visible = effects.lights;
    if (this.haloGroup) this.haloGroup.visible = effects.halo;
  }

  public spawnFirework(origin?: THREE.Vector3, customColors?: readonly THREE.Color[]): void {
    const theme = getSceneTheme(this.currentTheme);
    const center =
      origin ??
      new THREE.Vector3(
        (Math.random() - 0.5) * 4.4,
        3.7 + Math.random() * 2.1,
        -1.8 - Math.random() * 1.4,
      );
    const cols: readonly THREE.Color[] = customColors ?? [
      theme.top,
      theme.halo,
      new THREE.Color('#ffdf96'),
    ];
    const fallbackCol = theme.top;

    const N = 88;
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const vel: THREE.Vector3[] = [];
    for (let i = 0; i < N; i++) {
      pos[i * 3] = center.x;
      pos[i * 3 + 1] = center.y;
      pos[i * 3 + 2] = center.z;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const spd = 0.8 + Math.random() * 1.75;
      vel.push(
        new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * spd,
          Math.cos(phi) * spd + 0.35,
          Math.sin(phi) * Math.sin(theta) * spd,
        ),
      );
      const c = cols[i % cols.length] ?? fallbackCol;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.076,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(geo, mat);
    this.scene.add(pts);
    this.fireworks.push({ pts, vel, life: 0, maxLife: 1.45 });
  }

  public triggerStarPulse(): void {
    this.starPulse = 0.0;
    const t = getSceneTheme(this.currentTheme);
    this.spawnFirework(new THREE.Vector3(0, 5.45, 0.2), [
      t.top,
      t.halo,
      new THREE.Color('#fff9e0'),
    ]);
    window.setTimeout(() => {
      this.spawnFirework(new THREE.Vector3(-1.35, 4.1, 0.6), [
        t.halo,
        t.glint,
        new THREE.Color('#ffffff'),
      ]);
      this.spawnFirework(new THREE.Vector3(1.35, 3.9, 0.4), [
        t.top,
        t.ribbon,
        new THREE.Color('#ffffff'),
      ]);
    }, 200);
    window.setTimeout(() => {
      this.spawnFirework(new THREE.Vector3(0, 2.2, 1.4), [t.halo, t.top]);
    }, 420);
  }

  public spawnGiftBurst(idx: number, themeKey: ThemeKey): void {
    const entry = this.giftEntries[idx];
    if (!entry) return;
    const { wrap, ribbon } = getGiftThemeColors(idx, themeKey);
    const wp = new THREE.Vector3();
    entry.grp.getWorldPosition(wp);
    this.spawnFirework(wp.add(new THREE.Vector3(0, 0.52, 0)), [
      new THREE.Color(ribbon),
      new THREE.Color('#fff5d8'),
      new THREE.Color(wrap),
    ]);
  }

  public rotateToGift(idx: number): void {
    const entry = this.giftEntries[idx];
    if (!entry) return;
    const camAzimuth = Math.atan2(this.camera.position.x, this.camera.position.z);
    const desired = camAzimuth - entry.localAzimuth;
    const twoPi = Math.PI * 2;
    const delta = (((desired - this.treeRoot.rotation.y + Math.PI) % twoPi) + twoPi) % twoPi - Math.PI;
    this.targetTreeRotY = this.treeRoot.rotation.y + delta;
  }

  public pickAtPointer(clientX: number, clientY: number): PickResult {
    const r = this.renderer.domElement.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return { kind: 'none' };
    this.pointer.x = ((clientX - r.left) / r.width) * 2 - 1;
    this.pointer.y = -((clientY - r.top) / r.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);

    if (this.giftHitMeshes.length > 0) {
      const hits = this.raycaster.intersectObjects(this.giftHitMeshes, false);
      const first = hits[0];
      if (first && typeof first.object.userData.giftIdx === 'number') {
        return { kind: 'gift', idx: first.object.userData.giftIdx };
      }
    }
    if (this.topperHitMeshes.length > 0) {
      const tHits = this.raycaster.intersectObjects(this.topperHitMeshes, false);
      if (tHits.length > 0) {
        return { kind: 'topper' };
      }
    }
    return { kind: 'none' };
  }

  public getGiftScreenOrigin(idx: number): { readonly dx: number; readonly dy: number } {
    const entry = this.giftEntries[idx];
    if (!entry) return { dx: 0, dy: 180 };
    const rect = this.renderer.domElement.getBoundingClientRect();
    const wp = new THREE.Vector3();
    entry.grp.getWorldPosition(wp);
    wp.y += entry.cubeHeight * 0.92;
    wp.project(this.camera);

    const screenX = rect.left + (wp.x * 0.5 + 0.5) * rect.width;
    const screenY = rect.top + (-wp.y * 0.5 + 0.5) * rect.height;
    return {
      dx: Math.round(screenX - window.innerWidth / 2),
      dy: Math.round(screenY - window.innerHeight / 2),
    };
  }

  public getGiftTooltipPos(idx: number): { readonly x: number; readonly y: number } | null {
    const entry = this.giftEntries[idx];
    if (!entry) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    entry.grp.getWorldPosition(this.projVec);
    this.projVec.y += entry.cubeHeight + 0.48;
    this.projVec.project(this.camera);

    const sx = rect.left + (this.projVec.x * 0.5 + 0.5) * rect.width;
    const sy = rect.top + (-this.projVec.y * 0.5 + 0.5) * rect.height;
    return {
      x: Math.max(136, Math.min(window.innerWidth - 136, sx)),
      y: Math.max(96, Math.min(window.innerHeight - 68, sy)),
    };
  }

  public captureReadyCanvas(): HTMLCanvasElement {
    if (this.frondMesh) this.frondMesh.scale.set(1, 1, 1);
    if (this.foliageUniforms) this.foliageUniforms.uReveal.value = 1.0;
    if (this.frostUniforms) this.frostUniforms.uReveal.value = 1.0;
    if (this.glintUniforms) this.glintUniforms.uReveal.value = 1.0;
    if (this.ribbonUniforms) this.ribbonUniforms.uReveal.value = 1.0;
    if (this.topperGroup) this.topperGroup.scale.setScalar(1);
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement;
  }

  public step(input: StepInput): void {
    const { dt, elapsed: t, hidden, activeGift, effectiveHover, hoveredTopper, mouseNorm, effects } =
      input;

    if (this.igniteElapsed < IGNITE_DURATION) {
      this.igniteElapsed = hidden
        ? IGNITE_DURATION
        : Math.min(IGNITE_DURATION, this.igniteElapsed + dt);
    }
    const rawP = this.igniteElapsed / IGNITE_DURATION;
    const reveal = 1 - Math.pow(1 - rawP, 3);

    if (this.starPulse >= 0) {
      this.starPulse += dt * 0.72;
      if (this.starPulse > 1.15) this.starPulse = -1;
    }

    if (this.frondMesh) {
      const frondScale = 0.001 + 0.999 * reveal;
      this.frondMesh.scale.set(frondScale, frondScale, frondScale);
    }
    if (this.foliageUniforms) {
      this.foliageUniforms.uTime.value = t;
      this.foliageUniforms.uReveal.value = reveal;
      this.foliageUniforms.uPulse.value = this.starPulse;
    }
    if (this.frostUniforms) {
      this.frostUniforms.uTime.value = t;
      this.frostUniforms.uReveal.value = reveal;
      this.frostUniforms.uPulse.value = this.starPulse;
    }
    if (this.glintUniforms) {
      this.glintUniforms.uTime.value = t;
      this.glintUniforms.uReveal.value = reveal;
      this.glintUniforms.uPulse.value = this.starPulse;
    }
    if (this.ribbonUniforms) {
      this.ribbonUniforms.uTime.value = t;
      this.ribbonUniforms.uReveal.value = reveal;
      this.ribbonUniforms.uPulse.value = this.starPulse;
    }
    if (this.starFlareUniforms) {
      this.starFlareUniforms.uTime.value = t;
      const boostTarget =
        (hoveredTopper ? 0.55 : 0) +
        (this.starPulse >= 0 && this.starPulse < 0.45
          ? (1 - this.starPulse / 0.45) * 0.85
          : 0);
      this.starFlareUniforms.uBoost.value +=
        (boostTarget - this.starFlareUniforms.uBoost.value) * Math.min(1, dt * 8);
    }

    if (!this.prefersReducedMotion) {
      this.smoothParallax.x += (mouseNorm.x - this.smoothParallax.x) * Math.min(1, dt * 3.2);
      this.smoothParallax.y += (mouseNorm.y - this.smoothParallax.y) * Math.min(1, dt * 3.2);
      this.treeRoot.rotation.z = -this.smoothParallax.x * 0.022;
      this.treeRoot.rotation.x = this.smoothParallax.y * 0.018;
    }

    if (this.targetTreeRotY !== null) {
      const diff = this.targetTreeRotY - this.treeRoot.rotation.y;
      this.treeRoot.rotation.y += diff * Math.min(1, dt * 6.5);
      if (Math.abs(diff) < 0.004) {
        this.treeRoot.rotation.y = this.targetTreeRotY;
        this.targetTreeRotY = null;
      }
    } else if (!this.prefersReducedMotion && activeGift < 0 && effectiveHover < 0) {
      this.treeRoot.rotation.y += dt * 0.12;
    }

    if (this.haloGroup && this.haloGroup.visible && !this.prefersReducedMotion) {
      this.haloGroup.rotation.y -= dt * 0.2;
    }

    if (this.topperGroup) {
      const starP = THREE.MathUtils.clamp((rawP - 0.65) / 0.35, 0, 1);
      const starScale =
        starP < 1 ? (1 - Math.pow(1 - starP, 3)) * (1 + Math.sin(starP * Math.PI) * 0.15) : 1;
      const hoverBoost = hoveredTopper ? 1.09 : 1.0;
      this.topperGroup.scale.setScalar(Math.max(0.001, starScale * hoverBoost));

      if (this.topperCrystalMesh && this.topperWireMesh && !this.prefersReducedMotion) {
        this.topperCrystalMesh.rotation.y = t * 0.55;
        this.topperWireMesh.rotation.y = -t * 0.35;
      }
      const flare = this.topperGroup.getObjectByName('star-flare-billboard');
      if (flare) flare.quaternion.copy(this.camera.quaternion);
    }

    if (this.bokehPoints && !this.prefersReducedMotion) {
      this.bokehPoints.position.x = -this.smoothParallax.x * 0.28;
      this.bokehPoints.position.y = Math.sin(t * 0.35) * 0.08 + this.smoothParallax.y * 0.16;
    }

    for (const fl of this.fairyLights) {
      const w = 0.5 + 0.5 * Math.sin(t * fl.speed + fl.phase);
      fl.halo.material.opacity = (0.24 + w * 0.46) * reveal;
      const s = 0.18 + w * 0.11;
      fl.halo.scale.set(s, s, 1);
    }

    for (let i = 0; i < this.giftEntries.length; i++) {
      const ge = this.giftEntries[i];
      if (!ge) continue;
      const settleP = THREE.MathUtils.clamp((rawP - 0.25 - i * 0.03) / 0.45, 0, 1);
      const settleEase = 1 - Math.pow(1 - settleP, 3);
      const targetOpen = ge.idx === activeGift ? 1 : 0;
      const targetHover = ge.idx === effectiveHover && ge.idx !== activeGift ? 1 : 0;
      ge.openP += (targetOpen - ge.openP) * Math.min(1, dt * 8);
      ge.hoverP += (targetHover - ge.hoverP) * Math.min(1, dt * 11);

      ge.lidPivot.rotation.x = -ge.openP * 1.24;
      ge.grp.position.y =
        ge.baseY - (1 - settleEase) * 0.16 + ge.hoverP * 0.28 + ge.openP * 0.16;
      const s = (0.85 + 0.15 * settleEase) * (1.0 + ge.hoverP * 0.22 + ge.openP * 0.12);
      ge.grp.scale.setScalar(s);
      ge.rimMat.opacity = 0.26 + ge.hoverP * 0.74 + ge.openP * 0.68;
    }

    if (this.snowPoints && this.snowPoints.visible && !this.prefersReducedMotion && this.snowSpeeds) {
      const posAttr = this.snowPoints.geometry.attributes.position;
      if (posAttr instanceof THREE.BufferAttribute) {
        for (let i = 0; i < posAttr.count; i++) {
          let y = posAttr.getY(i) - (this.snowSpeeds[i] ?? 0.3) * dt;
          const x = posAttr.getX(i) + Math.sin(t * 0.7 + i) * 0.002;
          if (y < 0.02) y = 8.8;
          posAttr.setY(i, y);
          posAttr.setX(i, x);
        }
        posAttr.needsUpdate = true;
      }
    }

    if (effects.fireworks && !this.prefersReducedMotion && rawP >= 0.95) {
      this.nextFireworkTimer -= dt;
      if (this.nextFireworkTimer <= 0) {
        this.spawnFirework();
        this.nextFireworkTimer = 1.9 + Math.random() * 1.4;
      }
    }

    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      if (!fw) continue;
      fw.life += dt;
      const posAttr = fw.pts.geometry.attributes.position;
      if (posAttr instanceof THREE.BufferAttribute) {
        for (let k = 0; k < fw.vel.length; k++) {
          const v = fw.vel[k];
          if (!v) continue;
          v.y -= 1.25 * dt;
          v.multiplyScalar(0.985);
          posAttr.setXYZ(
            k,
            posAttr.getX(k) + v.x * dt,
            posAttr.getY(k) + v.y * dt,
            posAttr.getZ(k) + v.z * dt,
          );
        }
        posAttr.needsUpdate = true;
      }
      fw.pts.material.opacity = Math.max(0, 1 - fw.life / fw.maxLife);
      if (fw.life >= fw.maxLife) {
        this.scene.remove(fw.pts);
        fw.pts.geometry.dispose();
        fw.pts.material.dispose();
        this.fireworks.splice(i, 1);
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
