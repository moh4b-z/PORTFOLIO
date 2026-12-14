import { DOCUMENT } from '@angular/common';
import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import { PROFILE } from '../../data/profile.data';

@Component({
  selector: 'app-portfolio-page',
  templateUrl: './portfolio-page.component.html',
  styleUrl: './portfolio-page.component.css',
})
export class PortfolioPage {
  private readonly document = inject(DOCUMENT);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly profile = PROFILE;
  protected readonly menuOpen = signal(false);
  protected readonly activeSection = signal('inicio');

  constructor() {
    afterNextRender(() => this.watchSections());
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  private watchSections(): void {
    const view = this.document.defaultView;
    if (!view || typeof view.IntersectionObserver !== 'function') {
      return;
    }

    const nodes = this.host.nativeElement.querySelectorAll('[data-section]');
    const observer = new view.IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const target = visible?.target;
        const id = target instanceof HTMLElement ? target.dataset['section'] : undefined;
        if (id) {
          this.activeSection.set(id);
        }
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: [0.2, 0.45] },
    );

    nodes.forEach((node: Element) => {
      if (node instanceof HTMLElement) {
        observer.observe(node);
      }
    });
    this.destroyRef.onDestroy(() => observer.disconnect());
  }
}
