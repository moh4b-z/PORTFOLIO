import {
  Color,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import { Cloud } from './cloud/cloud';
import { CloudBody } from './cloud/cloud-body';
import { CloudChargeMode } from './cloud/cloud-charge';
import { CloudColor } from './cloud/cloud-color';
import { CloudText } from './cloud/cloud-text';
import { createClouds } from './cloud/create-clouds';

export type CloudSceneOptions = {
  reducedMotion?: boolean;
  color?: CloudColor;
  scatter?: boolean;
  charge?: CloudChargeMode;
  boltColor?: Color;
  text?: string;
  textScatter?: boolean;
  textAlign?: 'center' | 'start';
  textReform?: number;
  clouds?: boolean;
};

/** Enquadra e anima as nuvens. A forma, a cor e o desmanche ficam em cada nuvem. */
export class CloudScene {
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(35, 1, 0.1, 40);
  private readonly renderer: WebGLRenderer;
  private readonly geometry: PlaneGeometry;
  private readonly clouds: CloudBody[];
  private readonly rayOrigin = new Vector3();
  private readonly rayFar = new Vector3();
  private readonly rayDir = new Vector3();
  private pointer: { x: number; y: number } | null = null;
  private frame = 0;
  private lastTime = 0;
  private readonly reducedMotion: boolean;

  constructor(canvas: HTMLCanvasElement, options: CloudSceneOptions = {}) {
    this.reducedMotion = options.reducedMotion ?? false;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false });
    this.renderer.setClearColor(new Color('#ffffff'));
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.camera.position.set(0, 0.12, 9);
    const color = options.color ?? CloudColor.standard;
    if (options.clouds ?? true) {
      const build = createClouds(this.scene, {
        color,
        scatter: options.scatter ?? true,
        charge: options.charge ?? 'off',
        boltColor: options.boltColor,
      });
      this.clouds = build.clouds;
      this.geometry = build.geometry;
    } else {
      this.clouds = [];
      this.geometry = new PlaneGeometry(1, 1);
    }
    const text = this.readText(
      options.text ?? '',
      options.textScatter ?? true,
      color,
      options.textAlign ?? 'center',
      options.textReform ?? 1,
    );
    if (text) {
      this.clouds.push(text);
    }
  }

  /** O texto entra na mesma animação, mas um erro ao desenhá-lo não apaga as nuvens. */
  private readText(
    text: string,
    scatter: boolean,
    color: CloudColor,
    align: 'center' | 'start',
    reformDelay: number,
  ): CloudText | null {
    try {
      return CloudText.create(this.scene, text, scatter, color, align, reformDelay);
    } catch {
      return null;
    }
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
    const halfWidth = halfHeight * aspect;
    const tall = halfHeight > 1.85;
    const offset = tall ? halfHeight * 0.4 : 0;
    for (const cloud of this.clouds) {
      cloud.place(tall, offset);
      if (cloud instanceof CloudText) {
        const textHalfHeight = (this.camera.position.z - 0.55) * tan;
        cloud.frame(textHalfHeight * aspect, textHalfHeight);
      }
    }
    this.renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  paint(color: CloudColor = CloudColor.standard): void {
    for (const cloud of this.clouds) {
      cloud.paint(color);
    }
  }

  setScatter(enabled: boolean): void {
    for (const cloud of this.clouds) {
      if (cloud instanceof CloudText) {
        continue;
      }
      cloud.setScatter(enabled);
    }
  }

  /** Atualiza, em segundos, o tempo para a letra voltar a ficar sólida. */
  setTextReform(seconds: number): void {
    for (const cloud of this.clouds) {
      if (cloud instanceof CloudText) {
        cloud.setReformDelay(seconds);
      }
    }
  }

  setCharge(mode: CloudChargeMode): void {
    for (const cloud of this.clouds) {
      if (cloud instanceof Cloud) {
        cloud.setCharge(mode);
      }
    }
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
      cloud.dispose();
    }
    this.renderer.dispose();
  }

  private step(now: number): void {
    const time = now * 0.001;
    const dt = this.lastTime === 0 ? 0.016 : Math.min(0.033, Math.max(0.001, time - this.lastTime));
    this.lastTime = time;

    for (const cloud of this.clouds) {
      cloud.sway(time, this.reducedMotion);
    }
    if (!this.reducedMotion) {
      this.aim();
      for (const cloud of this.clouds) {
        cloud.push(this.rayOrigin, this.rayDir, dt);
        cloud.spring(dt);
      }
    }
    for (const cloud of this.clouds) {
      cloud.charge(dt, this.reducedMotion);
    }
  }

  private aim(): void {
    const pointer = this.pointer;
    if (!pointer) {
      this.rayDir.set(0, 0, 0);
      return;
    }
    this.rayOrigin.set(pointer.x, pointer.y, 0).unproject(this.camera);
    this.rayFar.set(pointer.x, pointer.y, 1).unproject(this.camera);
    this.rayDir.copy(this.rayFar).sub(this.rayOrigin);
  }
}
