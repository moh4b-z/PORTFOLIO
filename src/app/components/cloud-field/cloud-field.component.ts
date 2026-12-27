import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { Color } from 'three';
import { CloudBolt } from '../../scene/cloud/cloud-bolt';
import { CloudChargeMode } from '../../scene/cloud/cloud-charge';
import { CloudColor } from '../../scene/cloud/cloud-color';
import { CloudScene } from '../../scene/cloud-scene';

@Component({
  selector: 'app-cloud-field',
  template: `<canvas #canvas aria-hidden="true"></canvas>`,
  styles: `
    :host {
      display: block;
      position: absolute;
      inset: 0;
    }

    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
  `,
})
export class CloudField {
  /** Liga ou desliga o efeito de a nuvem se desmanchar no mouse. */
  readonly scatter = input(true);
  /**
   * off não carrega. touch exige o desmanche e o mouse na nuvem.
   * auto escurece e solta raios sozinha.
   */
  readonly charge = input<CloudChargeMode>('off');
  /** Cor do raio. O brilho local da nuvem usa a mesma cor. */
  readonly boltColor = input(CloudBolt.standard.getHexString());
  /**
   * Texto desenhado como letras de nuvem. Vazio não desenha nada.
   * Uma quebra de linha separa as linhas, por exemplo Mohammad e Salim.
   */
  readonly text = input('');
  /**
   * Ligado, o mouse parte as letras em pedaços de fumaça.
   * Desligado, as letras ficam inteiras. Não mexe nas nuvens de fundo.
   */
  readonly textScatter = input(true);
  /** center no meio do campo. start alinha o texto à esquerda, como o título. */
  readonly textAlign = input<'center' | 'start'>('center');
  /**
   * Segundos para a letra voltar a ficar sólida depois do mouse.
   * O objeto aceita outro valor depois, com setTextReform.
   */
  readonly textReform = input(1);
  /** Desligado, o campo desenha só o texto, sem as nuvens de fundo. */
  readonly clouds = input(true);
  /** Sem valor, a nuvem usa o azul claro padrão. */
  readonly shade = input(CloudColor.standard.shadeHex);
  readonly light = input(CloudColor.standard.lightHex);

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private scene: CloudScene | null = null;
  private observer: ResizeObserver | null = null;
  private readonly onMove = (event: PointerEvent) => {
    const rect = this.host.nativeElement.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) {
      return;
    }
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.scene?.setPointer(x, y);
  };
  private readonly onLeave = () => this.scene?.clearPointer();

  private alive = true;

  constructor() {
    afterNextRender(() => this.mount());
    this.destroyRef.onDestroy(() => this.unmount());
  }

  private mount(): void {
    const fonts = this.host.nativeElement.ownerDocument.fonts;
    if (this.text() && fonts) {
      void fonts.ready.then(() => {
        if (this.alive) {
          this.startScene();
        }
      });
      return;
    }
    this.startScene();
  }

  private startScene(): void {
    const view = this.host.nativeElement.ownerDocument.defaultView;
    const reduced = view?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? false;
    try {
      this.scene = new CloudScene(this.canvas().nativeElement, {
        reducedMotion: reduced,
        color: new CloudColor(this.shade(), this.light()),
        scatter: this.scatter(),
        charge: this.charge(),
        boltColor: new Color(`#${this.boltColor().replace('#', '')}`),
        text: this.text(),
        textScatter: this.textScatter(),
        textAlign: this.textAlign(),
        textReform: this.textReform(),
        clouds: this.clouds(),
      });
    } catch {
      return;
    }

    const fit = () => {
      const rect = this.host.nativeElement.getBoundingClientRect();
      this.scene?.resize(rect.width, rect.height);
    };
    fit();
    this.observer = new ResizeObserver(fit);
    this.observer.observe(this.host.nativeElement);
    this.host.nativeElement.addEventListener('pointermove', this.onMove);
    this.host.nativeElement.addEventListener('pointerleave', this.onLeave);
    this.scene.start();
    this.host.nativeElement.classList.add('is-ready');
  }

  /** Manda um novo tempo, em segundos, para a letra voltar a ficar sólida. */
  setTextReform(seconds: number): void {
    this.scene?.setTextReform(seconds);
  }

  private unmount(): void {
    this.alive = false;
    this.host.nativeElement.classList.remove('is-ready');
    this.host.nativeElement.removeEventListener('pointermove', this.onMove);
    this.host.nativeElement.removeEventListener('pointerleave', this.onLeave);
    this.observer?.disconnect();
    this.scene?.stop();
    this.scene = null;
  }
}
