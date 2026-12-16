import {
  CanvasTexture,
  Group,
  Mesh,
  Object3D,
  PlaneGeometry,
  ShaderMaterial,
  SRGBColorSpace,
  Vector3,
} from 'three';
import { CloudBody } from './cloud-body';
import { CloudColor } from './cloud-color';

const FONT = '700 168px "Bebas Neue", "Arial Narrow", Impact, sans-serif';

const VERT = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = `
  varying vec2 vUv;
  uniform sampler2D uMap;
  uniform vec3 uShade;
  uniform vec3 uLight;

  void main() {
    float alpha = texture2D(uMap, vUv).a;
    if (alpha < 0.02) discard;
    float lift = clamp(0.42 - (vUv.y * 2.0 - 1.0) * 0.22, 0.0, 1.0);
    vec3 ink = mix(uShade * 0.82, uLight, lift);
    gl_FragColor = vec4(ink, alpha);
  }
`;

type Letter = {
  mesh: Mesh;
  homeX: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

/** Texto com a cor, a borda suave e o desmanche opcional da nuvem. */
export class CloudText implements CloudBody {
  private scatterEnabled: boolean;
  private readonly letterWorld = new Vector3();

  private constructor(
    private readonly group: Group,
    private readonly letters: Letter[],
    private readonly materials: ShaderMaterial[],
    private readonly textures: CanvasTexture[],
    private readonly geometry: PlaneGeometry,
    private readonly baseX: number,
    private readonly baseY: number,
    readonly text: string,
    scatter: boolean,
  ) {
    this.scatterEnabled = scatter;
  }

  static create(
    parent: Object3D,
    text: string,
    scatter = true,
    color: CloudColor = CloudColor.standard,
  ): CloudText | null {
    const letters = text.trim();
    if (!letters) {
      return null;
    }
    const drawn = drawLetters(letters, color);
    if (!drawn) {
      return null;
    }
    parent.add(drawn.group);
    return new CloudText(
      drawn.group,
      drawn.letters,
      drawn.materials,
      drawn.textures,
      drawn.geometry,
      drawn.group.position.x,
      drawn.group.position.y,
      letters,
      scatter,
    );
  }

  paint(color: CloudColor = CloudColor.standard): void {
    for (const material of this.materials) {
      (material.uniforms['uShade'].value as CloudColor['shade']).copy(color.shade);
      (material.uniforms['uLight'].value as CloudColor['light']).copy(color.light);
    }
  }

  setScatter(enabled: boolean): void {
    this.scatterEnabled = enabled;
  }

  place(_tall: boolean, _offset: number): void {
    this.group.visible = true;
    this.group.position.y = this.baseY;
  }

  sway(time: number, frozen: boolean): void {
    const drift = frozen ? 0 : Math.sin(time * 0.55) * 0.12;
    this.group.position.x = this.baseX + drift;
  }

  push(origin: Vector3, direction: Vector3, dt: number): void {
    if (!this.scatterEnabled || !this.group.visible || Math.abs(direction.z) < 0.0001) {
      return;
    }
    this.group.updateWorldMatrix(true, false);
    const reach = 1.1 * this.group.scale.x;
    for (const letter of this.letters) {
      this.letterWorld.set(letter.x, letter.y, 0);
      this.group.localToWorld(this.letterWorld);
      const travel = (this.letterWorld.z - origin.z) / direction.z;
      const hitX = origin.x + direction.x * travel;
      const hitY = origin.y + direction.y * travel;
      const dx = this.letterWorld.x - hitX;
      const dy = this.letterWorld.y - hitY;
      const dist = Math.hypot(dx, dy);
      if (dist >= reach || dist < 0.0001) {
        continue;
      }
      const force = ((1 - dist / reach) * 22 * dt) / this.group.scale.x;
      letter.vx += (dx / dist) * force;
      letter.vy += (dy / dist) * force;
    }
  }

  charge(_dt: number, _frozen: boolean): void {}

  spring(dt: number): void {
    const drag = Math.exp(-7.2 * dt);
    for (const letter of this.letters) {
      letter.vx += (letter.homeX - letter.x) * 42 * dt;
      letter.vy += (0 - letter.y) * 42 * dt;
      letter.vx *= drag;
      letter.vy *= drag;
      letter.x += letter.vx * dt;
      letter.y += letter.vy * dt;
      letter.mesh.position.set(letter.x, letter.y, 0);
    }
  }

  dispose(): void {
    for (const material of this.materials) {
      material.dispose();
    }
    for (const texture of this.textures) {
      texture.dispose();
    }
    this.geometry.dispose();
  }
}

function drawLetters(
  text: string,
  color: CloudColor,
): {
  group: Group;
  letters: Letter[];
  materials: ShaderMaterial[];
  textures: CanvasTexture[];
  geometry: PlaneGeometry;
} | null {
  if (!document.createElement('canvas').getContext('2d')) {
    return null;
  }
  const geometry = new PlaneGeometry(1, 1);
  const group = new Group();
  const letters: Letter[] = [];
  const materials: ShaderMaterial[] = [];
  const textures: CanvasTexture[] = [];
  const glyphs = [...text];
  const drawn = glyphs.map((glyph) => (glyph === ' ' ? null : letterTexture(glyph)));
  const widths = drawn.map((glyph, index) =>
    glyphs[index] === ' ' ? 0.42 : (glyph?.width ?? 0),
  );
  const gap = 0.04;
  const total = widths.reduce((sum, width) => sum + width, 0) + gap * Math.max(0, glyphs.length - 1);
  let cursor = -total / 2;

  for (const [index, glyph] of drawn.entries()) {
    const width = widths[index];
    const homeX = cursor + width / 2;
    cursor += width + gap;
    if (!glyph) {
      continue;
    }
    const material = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uMap: { value: glyph.texture },
        uShade: { value: color.shade.clone() },
        uLight: { value: color.light.clone() },
      },
      vertexShader: VERT,
      fragmentShader: FRAG,
    });
    const mesh = new Mesh(geometry, material);
    mesh.position.set(homeX, 0, 0);
    mesh.scale.set(width, 1, 1);
    group.add(mesh);
    textures.push(glyph.texture);
    materials.push(material);
    letters.push({ mesh, homeX, x: homeX, y: 0, vx: 0, vy: 0 });
  }

  if (letters.length === 0) {
    geometry.dispose();
    return null;
  }

  group.position.set(0, 0, 0.55);
  group.scale.setScalar(Math.min(0.95, 3.4 / total));
  return { group, letters, materials, textures, geometry };
}

function letterTexture(glyph: string): { texture: CanvasTexture; width: number } | null {
  const measure = document.createElement('canvas').getContext('2d');
  if (!measure) {
    return null;
  }
  measure.font = FONT;
  const pad = 48;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(measure.measureText(glyph).width) + pad * 2;
  canvas.height = 168 + pad * 2;
  const ctx = canvas.getContext('2d');
  if (!ctx || canvas.width < 2) {
    return null;
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(255, 255, 255, 0.95)';
  ctx.shadowBlur = 26;
  ctx.fillText(glyph, canvas.width / 2, canvas.height / 2 + 6);
  ctx.shadowBlur = 12;
  ctx.fillText(glyph, canvas.width / 2, canvas.height / 2 + 6);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return { texture, width: canvas.width / canvas.height };
}
