import { Color, ShaderMaterial, Vector2 } from 'three';
import { CloudColor } from './cloud-color';

export type CloudLobe = { x: number; y: number; radius: number };

export type CloudPuff = {
  center: Vector2;
  homeX: number;
  homeY: number;
  vx: number;
  vy: number;
};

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
  uniform vec3 uShade;
  uniform vec3 uLight;
  uniform vec2 uGlowPos[2];
  uniform float uGlowPower[2];
  uniform vec3 uGlowColor;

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
    vec3 color = mix(uShade, uLight, lift);
    float glow = 0.0;
    for (int i = 0; i < 2; i++) {
      vec2 delta = vLocal - uGlowPos[i];
      glow += exp(-dot(delta, delta) * 7.2) * uGlowPower[i];
    }
    glow = clamp(glow, 0.0, 1.0);
    color = mix(color, uGlowColor, smoothstep(0.04, 0.7, glow) * 0.82);
    color += uGlowColor * glow * 0.08;
    gl_FragColor = vec4(color, alpha);
  }
`;

/** Silhueta de uma nuvem. Cada catálogo é uma forma diferente. */
export class CloudShape {
  static readonly catalog: CloudShape[] = [
    new CloudShape([
      { x: -0.72, y: -0.08, radius: 0.5 },
      { x: -0.28, y: -0.16, radius: 0.66 },
      { x: 0.22, y: -0.1, radius: 0.6 },
      { x: 0.7, y: -0.02, radius: 0.42 },
      { x: -0.42, y: 0.18, radius: 0.4 },
      { x: 0.04, y: 0.2, radius: 0.46 },
      { x: 0.42, y: 0.1, radius: 0.34 },
    ]),
    new CloudShape([
      { x: -0.4, y: -0.3, radius: 0.5 },
      { x: 0.1, y: -0.34, radius: 0.56 },
      { x: 0.5, y: -0.18, radius: 0.4 },
      { x: -0.22, y: 0.08, radius: 0.48 },
      { x: 0.24, y: 0.12, radius: 0.5 },
      { x: -0.02, y: 0.44, radius: 0.4 },
      { x: 0.3, y: 0.36, radius: 0.32 },
    ]),
    new CloudShape([
      { x: -0.12, y: -0.06, radius: 0.78 },
      { x: 0.36, y: 0.04, radius: 0.48 },
      { x: -0.52, y: 0.12, radius: 0.38 },
      { x: 0.08, y: 0.36, radius: 0.4 },
      { x: 0.5, y: 0.22, radius: 0.28 },
      { x: -0.06, y: -0.36, radius: 0.34 },
      { x: 0.48, y: -0.2, radius: 0.26 },
    ]),
    new CloudShape([
      { x: -0.86, y: 0.02, radius: 0.38 },
      { x: -0.42, y: -0.08, radius: 0.48 },
      { x: 0.04, y: 0.04, radius: 0.5 },
      { x: 0.48, y: -0.04, radius: 0.44 },
      { x: 0.88, y: 0.08, radius: 0.34 },
      { x: -0.16, y: 0.24, radius: 0.3 },
      { x: 0.3, y: 0.22, radius: 0.28 },
    ]),
    new CloudShape([
      { x: -0.06, y: -0.46, radius: 0.44 },
      { x: 0.16, y: -0.16, radius: 0.5 },
      { x: -0.18, y: 0.1, radius: 0.46 },
      { x: 0.1, y: 0.34, radius: 0.42 },
      { x: -0.02, y: 0.58, radius: 0.32 },
      { x: 0.3, y: 0.02, radius: 0.28 },
      { x: -0.32, y: -0.2, radius: 0.26 },
    ]),
    new CloudShape([
      { x: -0.58, y: -0.08, radius: 0.68 },
      { x: -0.22, y: 0.18, radius: 0.5 },
      { x: -0.74, y: 0.18, radius: 0.36 },
      { x: 0.16, y: -0.02, radius: 0.42 },
      { x: 0.5, y: 0.1, radius: 0.3 },
      { x: -0.08, y: -0.3, radius: 0.34 },
      { x: 0.28, y: 0.26, radius: 0.24 },
    ]),
    new CloudShape([
      { x: -0.5, y: 0.08, radius: 0.56 },
      { x: -0.18, y: -0.14, radius: 0.4 },
      { x: -0.66, y: -0.12, radius: 0.3 },
      { x: 0.3, y: 0.02, radius: 0.48 },
      { x: 0.6, y: 0.18, radius: 0.38 },
      { x: 0.42, y: -0.22, radius: 0.32 },
      { x: 0.04, y: 0.12, radius: 0.26 },
    ]),
  ];

  constructor(readonly lobes: readonly CloudLobe[]) {}

  toPuffs(): CloudPuff[] {
    return this.lobes.map((lobe) => ({
      center: new Vector2(lobe.x, lobe.y),
      homeX: lobe.x,
      homeY: lobe.y,
      vx: 0,
      vy: 0,
    }));
  }

  createMaterial(puffs: CloudPuff[], color: CloudColor = CloudColor.standard): ShaderMaterial {
    const material = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uCenter: { value: puffs.map((puff) => puff.center) },
        uRadius: { value: this.lobes.map((lobe) => lobe.radius) },
        uShade: { value: color.shade.clone() },
        uLight: { value: color.light.clone() },
        uGlowPos: { value: [new Vector2(), new Vector2()] },
        uGlowPower: { value: [0, 0] },
        uGlowColor: { value: new Color('#9fd4ff') },
      },
      vertexShader: VERT,
      fragmentShader: FRAG,
    });
    return material;
  }
}

/** A forma recebe a cor. Sem argumento, usa a cor padrão. */
export function paintCloudShape(
  material: ShaderMaterial,
  color: CloudColor = CloudColor.standard,
): void {
  (material.uniforms['uShade'].value as Color).copy(color.shade);
  (material.uniforms['uLight'].value as Color).copy(color.light);
}
