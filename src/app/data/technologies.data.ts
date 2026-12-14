/**
 * Ícones do Devicon. O visual só lê name e a URL.
 * Para incluir outra tecnologia, acrescente um item aqui.
 * https://devicon.dev/
 */

export interface TechnologyIcon {
  name: string;
  slug: string;
  version: string;
}

export const TECHNOLOGIES = [
  { name: 'PHP', slug: 'php', version: 'plain' },
  { name: 'TypeScript', slug: 'typescript', version: 'plain' },
  { name: 'JavaScript', slug: 'javascript', version: 'plain' },
  { name: 'Python', slug: 'python', version: 'plain' },
  { name: 'Kotlin', slug: 'kotlin', version: 'plain' },
  { name: 'Angular', slug: 'angular', version: 'plain' },
  { name: 'Next.js', slug: 'nextjs', version: 'plain' },
  { name: 'React', slug: 'react', version: 'original' },
  { name: 'Node.js', slug: 'nodejs', version: 'plain' },
  { name: 'Jetpack Compose', slug: 'jetpackcompose', version: 'plain' },
  { name: 'Android', slug: 'android', version: 'plain' },
  { name: 'MySQL', slug: 'mysql', version: 'original' },
  { name: 'SQLite', slug: 'sqlite', version: 'plain' },
  { name: 'AWS', slug: 'amazonwebservices', version: 'plain' },
  { name: 'Azure', slug: 'azure', version: 'plain' },
  { name: 'Google Cloud', slug: 'googlecloud', version: 'plain' },
  { name: 'Firebase', slug: 'firebase', version: 'plain' },
  { name: 'Git', slug: 'git', version: 'plain' },
  { name: 'Jest', slug: 'jest', version: 'plain' },
  { name: 'OpenCV', slug: 'opencv', version: 'plain' },
] as const satisfies readonly TechnologyIcon[];

export function technologyIconSrc(tech: Pick<TechnologyIcon, 'slug' | 'version'>): string {
  return `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${tech.slug}/${tech.slug}-${tech.version}.svg`;
}
