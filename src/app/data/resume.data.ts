/**
 * Contrato do currículo. A página só lê estes campos.
 * Para publicar outro PDF, substitua o arquivo em public/curriculo
 * ou altere href e fileName aqui. O visual não entra neste arquivo.
 */

export interface ResumeFile {
  href: string;
  fileName: string;
  label: string;
}

export interface ResumeSection {
  id: string;
  navLabel: string;
  kicker: string;
  title: string;
  text: string;
}

export const RESUME = {
  href: 'curriculo/Curriculo-Mohammad-Salim-Soares-Silva.pdf',
  fileName: 'Curriculo-Mohammad-Salim-Soares-Silva.pdf',
  label: 'Baixar currículo',
} as const satisfies ResumeFile;

export const RESUME_SECTION = {
  id: 'curriculo',
  navLabel: 'Currículo',
  kicker: 'PDF',
  title: 'Currículo',
  text: 'Trajetória, stack e contato no mesmo arquivo.',
} as const satisfies ResumeSection;
