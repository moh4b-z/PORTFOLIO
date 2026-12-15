import { DOCUMENT } from '@angular/common';
import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import { CloudField } from '../../components/cloud-field/cloud-field.component';
import { ResumeDownloadLink } from '../../components/resume-download/resume-download.directive';
import { PROFILE } from '../../data/profile.data';
import { RESUME, RESUME_SECTION } from '../../data/resume.data';
import { TECHNOLOGIES, technologyIconSrc } from '../../data/technologies.data';

@Component({
  selector: 'app-portfolio-page',
  imports: [ResumeDownloadLink, CloudField],
  templateUrl: './portfolio-page.component.html',
  styleUrl: './portfolio-page.component.css',
})
export class PortfolioPage {
  private readonly document = inject(DOCUMENT);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly profile = PROFILE;
  protected readonly resume = RESUME;
  protected readonly resumeSection = RESUME_SECTION;
  protected readonly technologies = TECHNOLOGIES;
  protected readonly technologyIcon = technologyIconSrc;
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
    if (!view) {
      return;
    }

    const nodes = this.host.nativeElement.querySelectorAll('[data-section]');
    const update = () => {
      const probe = view.innerHeight * 0.32;
      let current = '';
      nodes.forEach((node: Element) => {
        if (!(node instanceof HTMLElement)) {
          return;
        }
        const rect = node.getBoundingClientRect();
        if (rect.top <= probe && rect.bottom > probe) {
          current = node.dataset['section'] ?? current;
        }
      });
      if (current) {
        this.activeSection.set(current);
      }
    };

    update();
    view.addEventListener('scroll', update, { passive: true });
    this.destroyRef.onDestroy(() => view.removeEventListener('scroll', update));
  }
}
