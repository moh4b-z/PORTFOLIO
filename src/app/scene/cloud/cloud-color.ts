import { Color } from 'three';

/** Cor da nuvem. O padrão é o azul claro usado no portfólio. */
export class CloudColor {
  static readonly standard = new CloudColor('#78bdf5', '#e6f7ff');

  readonly shade: Color;
  readonly light: Color;

  constructor(
    readonly shadeHex: string,
    readonly lightHex: string,
  ) {
    this.shade = new Color(shadeHex);
    this.light = new Color(lightHex);
  }
}
