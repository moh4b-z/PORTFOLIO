import {
  CanvasTexture,
  ClampToEdgeWrapping,
  Group,
  LinearFilter,
  Mesh,
  Object3D,
  PlaneGeometry,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
} from 'three';
import { CloudBody } from './cloud-body';
import { CloudColor } from './cloud-color';

const FONT = '700 168px "Bebas Neue", "Arial Narrow", Impact, sans-serif';
const COLS = 5;
const ROWS = 7;
const REFORM_DELAY = 1;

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
  uniform vec2 uOffset;
  uniform vec2 uScale;
  uniform vec3 uShade;
  uniform vec3 uLight;
  uniform float uFade;

  void main() {
    vec2 uv = uOffset + vUv * uScale;
    float inkA = texture2D(uMap, uv).a;
    vec2 p = vUv * 2.0 - 1.0;
    float puff = 1.0 - smoothstep(0.18, 1.05, length(p));
    float smoke = mix(puff, 1.0, smoothstep(0.72, 1.0, uFade));
    float alpha = inkA * uFade * smoke;
    if (alpha < 0.02) discard;
    float lift = clamp(0.42 - (vUv.y * 2.0 - 1.0) * 0.22, 0.0, 1.0);
    vec3 solid = mix(uShade * 0.34, uShade * 0.62, lift);
    vec3 mist = mix(uLight, uShade, 0.35);
    vec3 ink = mix(mist, solid, smoothstep(0.35, 0.95, uFade));
    gl_FragColor = vec4(ink, alpha * mix(0.72, 1.0, uFade));
  }
`;

type Piece = {
  mesh: Mesh;
  material: ShaderMaterial;
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  fade: number;
  drift: number;
  pieceW: number;
  pieceH: number;
};

type Letter = {
  solid: Mesh;
  material: ShaderMaterial;
  pieces: Piece[];
  broken: boolean;
  lastHit: number;
};

/**
 * Texto em letras de nuvem.
 * Em repouso cada letra fica sólida. O mouse parte a letra em fumaça.
 * Depois do tempo de reforma, a letra volta a ficar inteira.
 */
export class CloudText implements CloudBody {
  private scatterEnabled: boolean;
  private reformDelay: number;
  private elapsed = 0;
  private readonly pieceWorld = new Vector3();

  private constructor(
    private readonly group: Group,
    private readonly letters: Letter[],
    private readonly textures: CanvasTexture[],
    private readonly geometry: PlaneGeometry,
    private baseX: number,
    private readonly baseY: number,
    readonly text: string,
    scatter: boolean,
    private readonly align: 'center' | 'start',
    private readonly contentWidth: number,
    private readonly contentHeight: number,
    reformDelay: number,
  ) {
    this.scatterEnabled = scatter;
    this.reformDelay = cleanDelay(reformDelay);
  }

  static create(
    parent: Object3D,
    text: string,
    scatter = true,
    color: CloudColor = CloudColor.standard,
    align: 'center' | 'start' = 'center',
    reformDelay = REFORM_DELAY,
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
      drawn.textures,
      drawn.geometry,
      drawn.group.position.x,
      drawn.group.position.y,
      letters,
      scatter,
      align,
      drawn.width,
      drawn.height,
      reformDelay,
    );
  }

  paint(color: CloudColor = CloudColor.standard): void {
    for (const letter of this.letters) {
      paintMaterial(letter.material, color);
      for (const piece of letter.pieces) {
        paintMaterial(piece.material, color);
      }
    }
  }

  setScatter(enabled: boolean): void {
    this.scatterEnabled = enabled;
  }

  /** Tempo, em segundos, para a letra voltar a ficar sólida depois do mouse. */
  setReformDelay(seconds: number): void {
    this.reformDelay = cleanDelay(seconds);
  }

  place(_tall: boolean, _offset: number): void {
    this.group.visible = true;
    this.group.position.y = this.baseY;
  }

  /** Encaixa o texto na área visível. No título, o alinhamento fica à esquerda. */
  frame(halfWidth: number, halfHeight: number): void {
    const marginX = halfWidth * (this.align === 'start' ? 0.12 : 0.08);
    const marginY = halfHeight * (this.align === 'start' ? 0.06 : 0.16);
    const scale = Math.min(
      (halfWidth * 2 - marginX * 2) / this.contentWidth,
      (halfHeight * 2 - marginY * 2) / this.contentHeight,
    );
    this.group.scale.setScalar(scale);
    const width = this.contentWidth * scale;
    this.baseX =
      this.align === 'start' ? -halfWidth + marginX + width / 2 : 0;
    this.group.position.x = this.baseX;
    this.group.position.y = this.baseY;
  }

  sway(time: number, frozen: boolean): void {
    const drift = frozen || this.align === 'start' ? 0 : Math.sin(time * 0.55) * 0.12;
    this.group.position.x = this.baseX + drift;
  }

  push(origin: Vector3, direction: Vector3, dt: number): void {
    if (!this.scatterEnabled || !this.group.visible || Math.abs(direction.z) < 0.0001) {
      return;
    }
    this.group.updateWorldMatrix(true, false);
    const reach = 1.25 * this.group.scale.x;
    for (const letter of this.letters) {
      let hit = false;
      for (const piece of letter.pieces) {
        const localX = letter.broken ? piece.x : piece.homeX;
        const localY = letter.broken ? piece.y : piece.homeY;
        this.pieceWorld.set(localX, localY, 0);
        this.group.localToWorld(this.pieceWorld);
        const travel = (this.pieceWorld.z - origin.z) / direction.z;
        const hitX = origin.x + direction.x * travel;
        const hitY = origin.y + direction.y * travel;
        const dx = this.pieceWorld.x - hitX;
        const dy = this.pieceWorld.y - hitY;
        const dist = Math.hypot(dx, dy);
        if (dist < reach && dist >= 0.0001) {
          hit = true;
        }
      }
      if (!hit) {
        continue;
      }
      this.breakLetter(letter);
      letter.lastHit = this.elapsed;
      for (const piece of letter.pieces) {
        this.pieceWorld.set(piece.x, piece.y, 0);
        this.group.localToWorld(this.pieceWorld);
        const travel = (this.pieceWorld.z - origin.z) / direction.z;
        const hitX = origin.x + direction.x * travel;
        const hitY = origin.y + direction.y * travel;
        const dx = this.pieceWorld.x - hitX;
        const dy = this.pieceWorld.y - hitY;
        const dist = Math.hypot(dx, dy);
        if (dist >= reach || dist < 0.0001) {
          continue;
        }
        const force = ((1 - dist / reach) * 34 * dt) / this.group.scale.x;
        piece.vx += (dx / dist) * force + piece.drift * force * 0.35;
        piece.vy += (dy / dist) * force + force * 0.95;
      }
    }
  }

  charge(_dt: number, _frozen: boolean): void {}

  spring(dt: number): void {
    this.elapsed += dt;
    const drag = Math.exp(-5.4 * dt);
    for (const letter of this.letters) {
      if (!letter.broken) {
        continue;
      }
      for (const piece of letter.pieces) {
        piece.vx += (piece.homeX - piece.x) * 28 * dt;
        piece.vy += (piece.homeY - piece.y) * 28 * dt;
        piece.vx *= drag;
        piece.vy *= drag;
        piece.x += piece.vx * dt;
        piece.y += piece.vy * dt;
        const dist = Math.hypot(piece.x - piece.homeX, piece.y - piece.homeY);
        const target = dist < 0.03 ? 1 : Math.max(0.04, 1 - dist * 1.7);
        piece.fade += (target - piece.fade) * Math.min(1, dt * 6);
        const grow = 1 + (1 - piece.fade) * 1.7;
        piece.mesh.position.set(piece.x, piece.y, 0);
        piece.mesh.scale.set(piece.pieceW * grow, piece.pieceH * grow, 1);
        piece.material.uniforms['uFade'].value = piece.fade;
      }
      if (this.elapsed - letter.lastHit >= this.reformDelay) {
        this.seal(letter);
      }
    }
  }

  dispose(): void {
    for (const letter of this.letters) {
      letter.material.dispose();
      for (const piece of letter.pieces) {
        piece.material.dispose();
      }
    }
    for (const texture of this.textures) {
      texture.dispose();
    }
    this.geometry.dispose();
  }

  private breakLetter(letter: Letter): void {
    if (letter.broken) {
      return;
    }
    letter.broken = true;
    letter.solid.visible = false;
    for (const piece of letter.pieces) {
      piece.mesh.visible = true;
    }
  }

  private seal(letter: Letter): void {
    letter.broken = false;
    letter.solid.visible = true;
    for (const piece of letter.pieces) {
      piece.x = piece.homeX;
      piece.y = piece.homeY;
      piece.vx = 0;
      piece.vy = 0;
      piece.fade = 1;
      piece.mesh.visible = false;
      piece.mesh.position.set(piece.homeX, piece.homeY, 0);
      piece.mesh.scale.set(piece.pieceW, piece.pieceH, 1);
      piece.material.uniforms['uFade'].value = 1;
    }
  }
}

function cleanDelay(seconds: number): number {
  return Number.isFinite(seconds) ? Math.max(0, seconds) : REFORM_DELAY;
}

function paintMaterial(material: ShaderMaterial, color: CloudColor): void {
  (material.uniforms['uShade'].value as CloudColor['shade']).copy(color.shade);
  (material.uniforms['uLight'].value as CloudColor['light']).copy(color.light);
}

function drawLetters(
  text: string,
  color: CloudColor,
): {
  group: Group;
  letters: Letter[];
  textures: CanvasTexture[];
  geometry: PlaneGeometry;
  width: number;
  height: number;
} | null {
  if (!document.createElement('canvas').getContext('2d')) {
    return null;
  }
  const geometry = new PlaneGeometry(1, 1);
  const group = new Group();
  const letters: Letter[] = [];
  const textures: CanvasTexture[] = [];
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const laid = lines.map((line) => layoutLine(line));
  if (laid.some((line) => line === null)) {
    geometry.dispose();
    return null;
  }
  const rows = laid as LineLayout[];
  const widest = Math.max(...rows.map((line) => line.total));
  const tall = rows.length * 1.08;

  rows.forEach((line, lineIndex) => {
    const y = ((rows.length - 1) / 2 - lineIndex) * 1.08;
    for (const glyph of line.glyphs) {
      textures.push(glyph.texture);
      letters.push(addLetter(group, geometry, glyph, y, color));
    }
  });

  if (letters.length === 0) {
    geometry.dispose();
    return null;
  }

  group.position.set(0, 0, 0.55);
  group.scale.setScalar(1);
  return { group, letters, textures, geometry, width: widest, height: tall };
}

type GlyphLayout = {
  texture: CanvasTexture;
  width: number;
  homeX: number;
};

type LineLayout = {
  glyphs: GlyphLayout[];
  total: number;
};

function layoutLine(line: string): LineLayout | null {
  const glyphs = [...line];
  const drawn = glyphs.map((glyph) => (glyph === ' ' ? null : letterTexture(glyph)));
  const widths = drawn.map((glyph, index) =>
    glyphs[index] === ' ' ? 0.38 : (glyph?.width ?? 0),
  );
  const gap = 0.03;
  const total = widths.reduce((sum, width) => sum + width, 0) + gap * Math.max(0, glyphs.length - 1);
  let cursor = -total / 2;
  const placed: GlyphLayout[] = [];
  for (const [index, glyph] of drawn.entries()) {
    const width = widths[index];
    const homeX = cursor + width / 2;
    cursor += width + gap;
    if (!glyph) {
      continue;
    }
    placed.push({ texture: glyph.texture, width, homeX });
  }
  return { glyphs: placed, total };
}

function addLetter(
  group: Group,
  geometry: PlaneGeometry,
  glyph: GlyphLayout,
  lineY: number,
  color: CloudColor,
): Letter {
  const material = letterMaterial(glyph.texture, color, new Vector2(0, 0), new Vector2(1, 1));
  const solid = new Mesh(geometry, material);
  solid.position.set(glyph.homeX, lineY, 0);
  solid.scale.set(glyph.width, 1, 1);
  solid.renderOrder = 80;
  group.add(solid);

  const pieces: Piece[] = [];
  const pieceW = glyph.width / COLS;
  const pieceH = 1 / ROWS;
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const pieceMaterial = letterMaterial(
        glyph.texture,
        color,
        new Vector2(col / COLS, row / ROWS),
        new Vector2(1 / COLS, 1 / ROWS),
      );
      const mesh = new Mesh(geometry, pieceMaterial);
      const homeX = glyph.homeX - glyph.width / 2 + (col + 0.5) * pieceW;
      const homeY = lineY - 0.5 + (row + 0.5) * pieceH;
      mesh.position.set(homeX, homeY, 0);
      mesh.scale.set(pieceW, pieceH, 1);
      mesh.renderOrder = 81;
      mesh.visible = false;
      group.add(mesh);
      pieces.push({
        mesh,
        material: pieceMaterial,
        homeX,
        homeY,
        x: homeX,
        y: homeY,
        vx: 0,
        vy: 0,
        fade: 1,
        drift: ((col * 17 + row * 31) % 9) / 4 - 1,
        pieceW,
        pieceH,
      });
    }
  }

  return { solid, material, pieces, broken: false, lastHit: 0 };
}

function letterMaterial(
  texture: CanvasTexture,
  color: CloudColor,
  offset: Vector2,
  scale: Vector2,
): ShaderMaterial {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uMap: { value: texture },
      uOffset: { value: offset },
      uScale: { value: scale },
      uShade: { value: color.shade.clone() },
      uLight: { value: color.light.clone() },
      uFade: { value: 1 },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
  });
}

function letterTexture(glyph: string): { texture: CanvasTexture; width: number } | null {
  const measure = document.createElement('canvas').getContext('2d');
  if (!measure) {
    return null;
  }
  measure.font = FONT;
  const pad = 14;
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
  ctx.shadowBlur = 18;
  ctx.fillText(glyph, canvas.width / 2, canvas.height / 2 + 6);
  ctx.shadowBlur = 8;
  ctx.fillText(glyph, canvas.width / 2, canvas.height / 2 + 6);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = ClampToEdgeWrapping;
  texture.wrapT = ClampToEdgeWrapping;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return { texture, width: canvas.width / canvas.height };
}
