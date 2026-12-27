import { Color, Mesh, ShaderMaterial, Vector2, Vector3 } from 'three';
import { CloudBody } from './cloud-body';
import { CloudBolt } from './cloud-bolt';
import { CloudCharge, CloudChargeMode } from './cloud-charge';
import { CloudColor } from './cloud-color';
import { CloudPuff } from './cloud-shape';

const STORM_SHADE = new Color('#143864');
const STORM_LIGHT = new Color('#6f9ec8');

export type CloudBand = 'mid' | 'high' | 'low';

export type CloudPlacement = {
  x: number;
  y: number;
  z: number;
  scale: number;
  band: CloudBand;
  phase: number;
};

/** Uma nuvem: forma, cor, desmanche opcional e carga. */
export class Cloud implements CloudBody {
  private scatterEnabled: boolean;
  private struck = false;
  private readonly chargeState: CloudCharge;
  private readonly bolts: CloudBolt[] = [];
  private readonly restShade = new Color();
  private readonly restLight = new Color();
  private readonly puffWorld = new Vector3();

  constructor(
    readonly mesh: Mesh,
    private readonly material: ShaderMaterial,
    private readonly puffs: CloudPuff[],
    private readonly placement: CloudPlacement,
    scatter = true,
    charge: CloudChargeMode = 'off',
    private boltColor: Color = CloudBolt.standard.clone(),
  ) {
    this.scatterEnabled = scatter;
    this.chargeState = new CloudCharge(charge);
    this.boltColor = boltColor.clone();
    (this.material.uniforms['uGlowColor'].value as Color).copy(this.boltColor);
    this.mesh.renderOrder = 20 + Math.round(placement.z * 100);
    this.restShade.copy(this.material.uniforms['uShade'].value as Color);
    this.restLight.copy(this.material.uniforms['uLight'].value as Color);
  }

  get chargeLevel(): number {
    return this.chargeState.amount;
  }

  paint(color: CloudColor = CloudColor.standard): void {
    this.restShade.copy(color.shade);
    this.restLight.copy(color.light);
    this.applyChargeColor(this.chargeState.amount);
  }

  setCharge(mode: CloudChargeMode): void {
    this.chargeState.setMode(mode);
  }

  setBoltColor(color: Color): void {
    this.boltColor.copy(color);
    (this.material.uniforms['uGlowColor'].value as Color).copy(color);
    for (const bolt of this.bolts) {
      bolt.setColor(color);
    }
  }

  setScatter(enabled: boolean): void {
    this.scatterEnabled = enabled;
  }

  place(tall: boolean, offset: number): void {
    if (this.placement.band === 'high') {
      this.mesh.visible = tall;
      this.mesh.position.y = offset;
      return;
    }
    if (this.placement.band === 'low') {
      this.mesh.visible = tall;
      this.mesh.position.y = -offset;
      return;
    }
    this.mesh.visible = true;
    this.mesh.position.y = this.placement.y;
  }

  sway(time: number, frozen: boolean): void {
    const drift = frozen ? 0 : Math.sin(time * 0.7 + this.placement.phase) * 0.22;
    this.mesh.position.x = this.placement.x + drift;
  }

  push(origin: Vector3, direction: Vector3, dt: number): void {
    this.struck = false;
    if (!this.scatterEnabled || !this.mesh.visible || Math.abs(direction.z) < 0.0001) {
      return;
    }
    this.mesh.updateWorldMatrix(true, false);
    const reach = 1.35 * this.mesh.scale.x;
    for (const puff of this.puffs) {
      this.puffWorld.set(puff.center.x, puff.center.y, 0);
      this.mesh.localToWorld(this.puffWorld);
      const travel = (this.puffWorld.z - origin.z) / direction.z;
      const hitX = origin.x + direction.x * travel;
      const hitY = origin.y + direction.y * travel;
      const dx = this.puffWorld.x - hitX;
      const dy = this.puffWorld.y - hitY;
      const dist = Math.hypot(dx, dy);
      if (dist >= reach || dist < 0.0001) {
        continue;
      }
      const force = ((1 - dist / reach) * 28 * dt) / this.mesh.scale.x;
      puff.vx += (dx / dist) * force;
      puff.vy += (dy / dist) * force;
      this.struck = true;
    }
  }

  charge(dt: number, frozen: boolean): void {
    const step = this.chargeState.tick(dt, this.scatterEnabled, this.struck, frozen);
    this.struck = false;
    this.applyChargeColor(step.level);
    if (step.strike && this.mesh.visible && this.bolts.length < 2) {
      const puff = this.puffs[Math.floor(Math.random() * this.puffs.length)];
      this.bolts.push(CloudBolt.spawn(this.mesh, puff.center.x, puff.center.y, this.boltColor));
    }
    for (let index = this.bolts.length - 1; index >= 0; index -= 1) {
      if (!this.bolts[index].tick(dt)) {
        this.bolts.splice(index, 1);
      }
    }
    this.paintGlow();
  }

  private paintGlow(): void {
    const positions = this.material.uniforms['uGlowPos'].value as Vector2[];
    const powers = this.material.uniforms['uGlowPower'].value as number[];
    for (let index = 0; index < 2; index += 1) {
      const bolt = this.bolts[index];
      if (!bolt) {
        powers[index] = 0;
        continue;
      }
      positions[index].set(bolt.glowX, bolt.glowY);
      powers[index] = bolt.glow * 0.9;
    }
  }

  private applyChargeColor(level: number): void {
    const shade = this.material.uniforms['uShade'].value as Color;
    const light = this.material.uniforms['uLight'].value as Color;
    shade.copy(this.restShade).lerp(STORM_SHADE, level);
    light.copy(this.restLight).lerp(STORM_LIGHT, level);
  }

  spring(dt: number): void {
    const drag = Math.exp(-7.2 * dt);
    for (const puff of this.puffs) {
      puff.vx += (puff.homeX - puff.center.x) * 42 * dt;
      puff.vy += (puff.homeY - puff.center.y) * 42 * dt;
      puff.vx *= drag;
      puff.vy *= drag;
      puff.center.x += puff.vx * dt;
      puff.center.y += puff.vy * dt;
    }
  }

  dispose(): void {
    for (const bolt of this.bolts) {
      bolt.dispose();
    }
    this.bolts.length = 0;
    this.material.dispose();
  }
}
