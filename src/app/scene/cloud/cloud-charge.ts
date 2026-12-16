/** off não carrega. touch exige o desmanche e o mouse na nuvem. auto carrega sozinha. */
export type CloudChargeMode = 'off' | 'touch' | 'auto';

export type CloudChargeStep = {
  level: number;
  strike: boolean;
};

/** Acumula a carga e decide quando a nuvem solta um raio. */
export class CloudCharge {
  private level = 0;
  private cooldown = 0.4;

  constructor(private mode: CloudChargeMode = 'off') {}

  get amount(): number {
    return this.level;
  }

  setMode(mode: CloudChargeMode): void {
    this.mode = mode;
  }

  tick(dt: number, scatterOn: boolean, struck: boolean, frozen: boolean): CloudChargeStep {
    if (this.mode === 'touch') {
      if (!scatterOn) {
        this.level = Math.max(0, this.level - dt * 0.9);
      } else if (struck) {
        this.level = Math.min(1, this.level + dt * 0.72);
      } else {
        this.level = Math.max(0, this.level - dt * 0.45);
      }
    } else if (this.mode === 'auto') {
      this.level = Math.min(1, this.level + dt * 0.2);
    } else {
      this.level = Math.max(0, this.level - dt * 0.8);
    }

    this.cooldown = Math.max(0, this.cooldown - dt);
    const live = this.mode === 'auto' || (this.mode === 'touch' && struck && scatterOn);
    const strike = !frozen && live && this.level > 0.6 && this.cooldown <= 0;
    if (strike) {
      this.cooldown = 0.72 - this.level * 0.46;
    }
    return { level: this.level, strike };
  }
}
