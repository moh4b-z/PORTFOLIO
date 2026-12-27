import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Mesh,
  Object3D,
  ShaderMaterial,
  Vector2,
} from 'three';

const VERT = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = `
  varying vec2 vUv;
  uniform float uAlpha;
  uniform vec3 uColor;

  void main() {
    float edge = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
    float core = smoothstep(0.35, 0.95, edge);
    vec3 pale = mix(uColor, vec3(1.0, 0.98, 0.86), 0.42);
    vec3 color = mix(uColor * 0.82, pale, core);
    float root = smoothstep(0.0, 0.34, vUv.y);
    float alpha = edge * uAlpha * root;
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(color, alpha);
  }
`;

/** Um raio atrás da nuvem: o começo fica coberto e só a ponta aparece. */
export class CloudBolt {
  static readonly standard = new Color('#9fd4ff');

  private readonly material: ShaderMaterial;
  private readonly mesh: Mesh;
  private age = 0;
  private strength = 1;
  private readonly life = 0.22;

  private constructor(
    material: ShaderMaterial,
    mesh: Mesh,
    readonly color: Color,
  ) {
    this.material = material;
    this.mesh = mesh;
  }

  get glowX(): number {
    return this.mesh.position.x;
  }

  get glowY(): number {
    return this.mesh.position.y - 0.28;
  }

  get glow(): number {
    return this.strength;
  }

  static spawn(parent: Object3D, x: number, y: number, color: Color = CloudBolt.standard): CloudBolt {
    const tint = color.clone();
    const material = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uAlpha: { value: 1 },
        uColor: { value: tint.clone() },
      },
      vertexShader: VERT,
      fragmentShader: FRAG,
    });
    const mesh = new Mesh(boltGeometry(), material);
    mesh.position.set(x, y + 0.12, -0.04);
    mesh.renderOrder = parent.renderOrder - 1;
    parent.add(mesh);
    return new CloudBolt(material, mesh, tint);
  }

  setColor(color: Color): void {
    this.color.copy(color);
    (this.material.uniforms['uColor'].value as Color).copy(color);
  }

  tick(dt: number): boolean {
    this.age += dt;
    const fade = 1 - this.age / this.life;
    const flicker = this.age < 0.05 ? 1 : 0.42 + Math.abs(Math.sin(this.age * 95)) * 0.58;
    this.strength = Math.max(0, fade) * flicker;
    this.material.uniforms['uAlpha'].value = this.strength;
    if (this.age < this.life) {
      return true;
    }
    this.dispose();
    return false;
  }

  dispose(): void {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}

function boltGeometry(): BufferGeometry {
  const main = path(1.85, 7, 0.26);
  const forkAt = main[5];
  const fork = path(0.52, 3, 0.2).map(
    (point) => new Vector2(forkAt.x + point.x + 0.06, forkAt.y + point.y),
  );
  return ribbon([...main, ...fork], [main.length, fork.length], 0.05);
}

function path(length: number, segments: number, drift: number): Vector2[] {
  const points = [new Vector2(0, 0.08)];
  let x = 0;
  let y = 0.08;
  for (let index = 0; index < segments; index += 1) {
    x += (Math.random() - 0.5) * drift;
    y -= length / segments;
    points.push(new Vector2(x, y));
  }
  return points;
}

function ribbon(points: Vector2[], counts: number[], width: number): BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let cursor = 0;

  for (const count of counts) {
    const run = points.slice(cursor, cursor + count);
    cursor += count;
    const start = positions.length / 3;
    for (let index = 0; index < run.length; index += 1) {
      const prev = run[Math.max(0, index - 1)];
      const next = run[Math.min(run.length - 1, index + 1)];
      const tx = next.x - prev.x;
      const ty = next.y - prev.y;
      const span = Math.hypot(tx, ty) || 1;
      const nx = -ty / span;
      const ny = tx / span;
      const taper = 1 - index / Math.max(1, run.length - 1);
      const half = width * (0.25 + taper * 0.75);
      const point = run[index];
      positions.push(point.x + nx * half, point.y + ny * half, 0);
      positions.push(point.x - nx * half, point.y - ny * half, 0);
      const v = index / Math.max(1, run.length - 1);
      uvs.push(0, v, 1, v);
    }
    for (let index = 0; index < run.length - 1; index += 1) {
      const a = start + index * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}
