import {
  Color,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';

const LAYOUTS = [
  { x: -0.95, y: 0.16, z: 0.1, scale: 0.9, band: 'mid' },
  { x: 0.2, y: -0.08, z: 0.3, scale: 1.125, band: 'mid' },
  { x: 1.35, y: 0.12, z: -0.2, scale: 0.775, band: 'mid' },
  { x: -0.55, y: 0, z: 0.12, scale: 0.7, band: 'high' },
  { x: 0.85, y: 0, z: -0.08, scale: 0.6, band: 'high' },
  { x: -0.25, y: 0, z: 0.18, scale: 0.725, band: 'low' },
  { x: 1.05, y: 0, z: 0.02, scale: 0.575, band: 'low' },
] as const;

const SHAPES = [
  [
    { x: -0.72, y: -0.08, radius: 0.5 },
    { x: -0.28, y: -0.16, radius: 0.66 },
    { x: 0.22, y: -0.1, radius: 0.6 },
    { x: 0.7, y: -0.02, radius: 0.42 },
    { x: -0.42, y: 0.18, radius: 0.4 },
    { x: 0.04, y: 0.2, radius: 0.46 },
    { x: 0.42, y: 0.1, radius: 0.34 },
  ],
  [
    { x: -0.4, y: -0.3, radius: 0.5 },
    { x: 0.1, y: -0.34, radius: 0.56 },
    { x: 0.5, y: -0.18, radius: 0.4 },
    { x: -0.22, y: 0.08, radius: 0.48 },
    { x: 0.24, y: 0.12, radius: 0.5 },
    { x: -0.02, y: 0.44, radius: 0.4 },
    { x: 0.3, y: 0.36, radius: 0.32 },
  ],
  [
    { x: -0.12, y: -0.06, radius: 0.78 },
    { x: 0.36, y: 0.04, radius: 0.48 },
    { x: -0.52, y: 0.12, radius: 0.38 },
    { x: 0.08, y: 0.36, radius: 0.4 },
    { x: 0.5, y: 0.22, radius: 0.28 },
    { x: -0.06, y: -0.36, radius: 0.34 },
    { x: 0.48, y: -0.2, radius: 0.26 },
  ],
  [
    { x: -0.86, y: 0.02, radius: 0.38 },
    { x: -0.42, y: -0.08, radius: 0.48 },
    { x: 0.04, y: 0.04, radius: 0.5 },
    { x: 0.48, y: -0.04, radius: 0.44 },
    { x: 0.88, y: 0.08, radius: 0.34 },
    { x: -0.16, y: 0.24, radius: 0.3 },
    { x: 0.3, y: 0.22, radius: 0.28 },
  ],
  [
    { x: -0.06, y: -0.46, radius: 0.44 },
    { x: 0.16, y: -0.16, radius: 0.5 },
    { x: -0.18, y: 0.1, radius: 0.46 },
    { x: 0.1, y: 0.34, radius: 0.42 },
    { x: -0.02, y: 0.58, radius: 0.32 },
    { x: 0.3, y: 0.02, radius: 0.28 },
    { x: -0.32, y: -0.2, radius: 0.26 },
  ],
  [
    { x: -0.58, y: -0.08, radius: 0.68 },
    { x: -0.22, y: 0.18, radius: 0.5 },
    { x: -0.74, y: 0.18, radius: 0.36 },
    { x: 0.16, y: -0.02, radius: 0.42 },
    { x: 0.5, y: 0.1, radius: 0.3 },
    { x: -0.08, y: -0.3, radius: 0.34 },
    { x: 0.28, y: 0.26, radius: 0.24 },
  ],
  [
    { x: -0.5, y: 0.08, radius: 0.56 },
    { x: -0.18, y: -0.14, radius: 0.4 },
    { x: -0.66, y: -0.12, radius: 0.3 },
    { x: 0.3, y: 0.02, radius: 0.48 },
    { x: 0.6, y: 0.18, radius: 0.38 },
    { x: 0.42, y: -0.22, radius: 0.32 },
    { x: 0.04, y: 0.12, radius: 0.26 },
  ],
] as const;

const VERT = `
  varying vec2 vLocal;

  void main() {
    vLocal = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = `
  varying vec2 vLocal;
  uniform vec2 uCenter[7];
  uniform float uRadius[7];

  float blob(vec2 p, vec2 center, float radius) {
    float falloff = length(p - center) / radius;
    return pow(clamp(1.0 - falloff, 0.0, 1.0), 1.65);
  }

  void main() {
    float field = 0.0;
    for (int i = 0; i < 7; i++) {
      field += blob(vLocal, uCenter[i], uRadius[i]);
    }
    float alpha = smoothstep(0.34, 0.62, field);
    if (alpha < 0.02) discard;

    float lift = clamp(0.55 - vLocal.y * 0.35, 0.0, 1.0);
    vec3 shade = vec3(0.47, 0.74, 0.96);
    vec3 light = vec3(0.9, 0.97, 1.0);
    gl_FragColor = vec4(mix(shade, light, lift), alpha * 0.92);
  }
`;

type Puff = {
  center: Vector2;
  homeX: number;
  homeY: number;
  vx: number;
  vy: number;
};

type Cloud = {
  mesh: Mesh;
  material: ShaderMaterial;
  band: string;
  baseX: number;
  baseY: number;
  phase: number;
  puffs: Puff[];
};

/** Nuvens que deslizam, se desmancham sob o mouse e voltam ao formato. */
export class CloudScene {
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(35, 1, 0.1, 40);
  private readonly renderer: WebGLRenderer;
  private readonly geometry = new PlaneGeometry(5.2, 4.2);
  private readonly clouds: Cloud[] = [];
  private readonly rayOrigin = new Vector3();
  private readonly rayFar = new Vector3();
  private readonly rayDir = new Vector3();
  private readonly puffWorld = new Vector3();
  private pointer: { x: number; y: number } | null = null;
  private frame = 0;
  private lastTime = 0;
  private readonly reducedMotion: boolean;

  constructor(canvas: HTMLCanvasElement, reducedMotion: boolean) {
    this.reducedMotion = reducedMotion;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false });
    this.renderer.setClearColor(new Color('#ffffff'));
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.camera.position.set(0, 0.12, 9);
    this.build();
  }

  resize(width: number, height: number): void {
    if (width < 2 || height < 2) {
      return;
    }
    const aspect = width / height;
    const tan = Math.tan((this.camera.fov * Math.PI) / 360);
    const zForHeight = 1.15 / tan;
    const zForWidth = 2.55 / tan / aspect;
    this.camera.position.z = Math.max(zForHeight, zForWidth);
    const halfHeight = this.camera.position.z * tan;
    const tall = halfHeight > 1.85;
    const offset = tall ? halfHeight * 0.4 : 0;
    for (const cloud of this.clouds) {
      if (cloud.band === 'high') {
        cloud.mesh.visible = tall;
        cloud.mesh.position.y = offset;
      } else if (cloud.band === 'low') {
        cloud.mesh.visible = tall;
        cloud.mesh.position.y = -offset;
      } else {
        cloud.mesh.visible = true;
        cloud.mesh.position.y = cloud.baseY;
      }
    }
    this.renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  setPointer(x: number, y: number): void {
    this.pointer = { x, y };
  }

  clearPointer(): void {
    this.pointer = null;
  }

  start(): void {
    const loop = (now: number) => {
      this.frame = requestAnimationFrame(loop);
      this.step(now);
      this.renderer.render(this.scene, this.camera);
    };
    this.frame = requestAnimationFrame(loop);
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
    this.geometry.dispose();
    for (const cloud of this.clouds) {
      cloud.material.dispose();
    }
    this.renderer.dispose();
  }

  private build(): void {
    for (const [index, layout] of LAYOUTS.entries()) {
      const shape = SHAPES[index];
      const puffs: Puff[] = shape.map((piece) => ({
        center: new Vector2(piece.x, piece.y),
        homeX: piece.x,
        homeY: piece.y,
        vx: 0,
        vy: 0,
      }));
      const material = new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uCenter: { value: puffs.map((puff) => puff.center) },
          uRadius: { value: shape.map((piece) => piece.radius) },
        },
        vertexShader: VERT,
        fragmentShader: FRAG,
      });
      const mesh = new Mesh(this.geometry, material);
      mesh.position.set(layout.x, layout.y, layout.z);
      mesh.scale.setScalar(layout.scale);
      mesh.visible = layout.band === 'mid';
      this.scene.add(mesh);
      this.clouds.push({
        mesh,
        material,
        band: layout.band,
        baseX: layout.x,
        baseY: layout.y,
        phase: index * 1.8,
        puffs,
      });
    }
  }

  private step(now: number): void {
    const time = now * 0.001;
    const dt = this.lastTime === 0 ? 0.016 : Math.min(0.033, Math.max(0.001, time - this.lastTime));
    this.lastTime = time;

    for (const cloud of this.clouds) {
      const sway = this.reducedMotion ? 0 : Math.sin(time * 0.7 + cloud.phase) * 0.22;
      cloud.mesh.position.x = cloud.baseX + sway;
    }

    if (!this.reducedMotion) {
      this.scatter(dt);
      this.spring(dt);
    }
  }

  private scatter(dt: number): void {
    const pointer = this.pointer;
    if (!pointer) {
      return;
    }
    this.rayOrigin.set(pointer.x, pointer.y, 0).unproject(this.camera);
    this.rayFar.set(pointer.x, pointer.y, 1).unproject(this.camera);
    this.rayDir.copy(this.rayFar).sub(this.rayOrigin);
    if (Math.abs(this.rayDir.z) < 0.0001) {
      return;
    }

    for (const cloud of this.clouds) {
      if (!cloud.mesh.visible) {
        continue;
      }
      cloud.mesh.updateWorldMatrix(true, false);
      const reach = 1.35 * cloud.mesh.scale.x;
      for (const puff of cloud.puffs) {
        this.puffWorld.set(puff.center.x, puff.center.y, 0);
        cloud.mesh.localToWorld(this.puffWorld);
        const travel = (this.puffWorld.z - this.rayOrigin.z) / this.rayDir.z;
        const hitX = this.rayOrigin.x + this.rayDir.x * travel;
        const hitY = this.rayOrigin.y + this.rayDir.y * travel;
        const dx = this.puffWorld.x - hitX;
        const dy = this.puffWorld.y - hitY;
        const dist = Math.hypot(dx, dy);
        if (dist >= reach || dist < 0.0001) {
          continue;
        }
        const push = ((1 - dist / reach) * 28 * dt) / cloud.mesh.scale.x;
        puff.vx += (dx / dist) * push;
        puff.vy += (dy / dist) * push;
      }
    }
  }

  private spring(dt: number): void {
    const drag = Math.exp(-7.2 * dt);
    for (const cloud of this.clouds) {
      for (const puff of cloud.puffs) {
        puff.vx += (puff.homeX - puff.center.x) * 42 * dt;
        puff.vy += (puff.homeY - puff.center.y) * 42 * dt;
        puff.vx *= drag;
        puff.vy *= drag;
        puff.center.x += puff.vx * dt;
        puff.center.y += puff.vy * dt;
      }
    }
  }
}
