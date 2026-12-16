import { Vector3 } from 'three';
import { CloudColor } from './cloud-color';

/** O que a cena anima: forma ou texto com propriedade de nuvem. */
export interface CloudBody {
  place(tall: boolean, offset: number): void;
  sway(time: number, frozen: boolean): void;
  push(origin: Vector3, direction: Vector3, dt: number): void;
  spring(dt: number): void;
  charge(dt: number, frozen: boolean): void;
  paint(color?: CloudColor): void;
  setScatter(enabled: boolean): void;
  dispose(): void;
}
