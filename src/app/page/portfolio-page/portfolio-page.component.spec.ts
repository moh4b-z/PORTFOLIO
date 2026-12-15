import { TestBed } from '@angular/core/testing';
import { PortfolioPage } from './portfolio-page.component';

describe('PortfolioPage', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [PortfolioPage],
    }).compileComponents();
  });

  it('mostra nome, seções e projetos do perfil', async () => {
    const fixture = TestBed.createComponent(PortfolioPage);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const text = root.textContent ?? '';
    const headings = root.querySelectorAll('h1');
    expect(headings.length).toBe(1);
    expect(headings[0]?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Mohammad Salim Soares Silva',
    );
    expect(text).toContain('Sobre mim');
    expect(text).toContain('OportunyFam');
    expect(text).toContain('Alphacode');
    expect(text).toContain('SENAI Jandira');
    expect(text).toContain('CoBICET');
    expect(text).toContain('Escola da Nuvem');
    expect(text).toContain('Tecnologias');
    expect(text).toContain('Jetpack Compose');

    const socials = root.querySelectorAll('.name-socials a');
    expect(socials.length).toBe(2);
    expect(socials[0]?.getAttribute('href')).toBe('https://www.linkedin.com/in/mohammad-salim-s-s/');
    expect(socials[1]?.getAttribute('href')).toBe('https://github.com/moh4b-z');
    socials.forEach((link) => {
      expect(link.getAttribute('target')).toBe('_blank');
    });

    const icons = root.querySelectorAll('.tech-grid img');
    expect(icons.length).toBe(20);
    expect(icons[0]?.getAttribute('src')).toContain('devicon');

    const download = root.querySelector('a[download]');
    expect(download?.getAttribute('href')).toBe(
      'curriculo/Curriculo-Mohammad-Salim-Soares-Silva.pdf',
    );
    expect(download?.getAttribute('download')).toBe(
      'Curriculo-Mohammad-Salim-Soares-Silva.pdf',
    );
    expect(download?.textContent).toContain('Baixar currículo');
    expect(root.querySelectorAll('a[download]').length).toBe(1);
  });

  it('não monta a cena 3D', async () => {
    const fixture = TestBed.createComponent(PortfolioPage);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('app-timeline-scene')).toBeNull();
    expect(root.querySelectorAll('app-cloud-field').length).toBe(3);
  });

  it('não mostra o bloco de criar algo', async () => {
    const fixture = TestBed.createComponent(PortfolioPage);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const text = root.textContent ?? '';
    expect(text).not.toContain('Vamos criar');
    expect(root.querySelector('form')).toBeNull();
    expect(root.querySelector('#contato')).toBeNull();
  });
});
