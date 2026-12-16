import { Mesh, ShaderMaterial, Vector3 } from 'three';
import { CloudBody } from './cloud-body';
import { CloudColor } from './cloud-color';
import { CloudPuff, paintCloudShape } from './cloud-shape';

export type CloudBand = 'mid' | 'high' | 'low';

export type CloudPlacement = {
  x: number;
  y: number;
  z: number;
  scale: number;
  band: CloudBand;
  phase: number;
};

/** Uma nuvem: forma, cor e o efeito opcional de se desmanchar. */
export class Cloud implements CloudBody {
  private scatterEnabled: boolean;
  private readonly puffWorld = new Vector3();

  constructor(
    readonly mesh: Mesh,
    private readonly material: ShaderMaterial,
    private readonly puffs: CloudPuff[],
    private readonly placement: CloudPlacement,
    scatter = true,
  ) {
    this.scatterEnabled = scatter;
  }

  paint(color: CloudColor = CloudColor.standard): void {
    paintCloudShape(this.material, color);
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
    }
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
    this.material.dispose();
  }
}
