import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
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
  /** Texto que entra com a cor e a borda da nuvem. Vazio não desenha nada. */
  readonly text = input('');
  /** Se o texto se desmancha no mouse. Independente das nuvens de fundo. */
  readonly textScatter = input(true);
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

  constructor() {
    afterNextRender(() => this.mount());
    this.destroyRef.onDestroy(() => this.unmount());
  }

  private mount(): void {
    const view = this.host.nativeElement.ownerDocument.defaultView;
    const reduced = view?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? false;
    try {
      this.scene = new CloudScene(this.canvas().nativeElement, {
        reducedMotion: reduced,
        color: new CloudColor(this.shade(), this.light()),
        scatter: this.scatter(),
        charge: this.charge(),
        text: this.text(),
        textScatter: this.textScatter(),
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
  }

  private unmount(): void {
    this.host.nativeElement.removeEventListener('pointermove', this.onMove);
    this.host.nativeElement.removeEventListener('pointerleave', this.onLeave);
    this.observer?.disconnect();
    this.scene?.stop();
    this.scene = null;
  }
}
