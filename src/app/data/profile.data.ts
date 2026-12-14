/**
 * Texto do portfólio. O currículo em PDF atualiza esta cópia;
 * o arquivo para download fica em resume.data.ts.
 */
import { RESUME_SECTION } from './resume.data';

export interface NavItem {
  id: string;
  label: string;
}

export interface SocialLink {
  label: string;
  short: string;
  href: string;
  mark: 'linkedin' | 'github';
}

export interface AboutBlock {
  index: string;
  title: string;
  text: string;
}

export interface Project {
  name: string;
  year: string;
  text: string;
  tags: readonly string[];
  href: string | null;
}

export interface ServiceItem {
  title: string;
  text: string;
}

export interface Milestone {
  year: string;
  title: string;
  text: string;
  tone: 'lead' | 'card' | 'side' | 'now';
}

export interface Certificate {
  title: string;
  issuer: string;
  year: string;
  detail: string;
}

export interface Publication {
  title: string;
  venue: string;
  year: string;
  text: string;
}

export const PROFILE = {
  name: 'Mohammad Salim',
  fullName: 'Mohammad Salim Soares Silva',
  givenName: 'Mohammad',
  surname: 'Salim',
  familyName: 'Soares Silva',
  role: 'Desenvolvedor full stack e graduando em análise de dados',
  location: 'São Paulo, Brasil',
  email: 'mohammadsalim10000@gmail.com',
  phone: '11 96977-5971',
  phoneHref: 'tel:+5511969775971',
  lead: 'Sustento aplicações web e mobile de alto tráfego e sistemas com grande volume de dados.',
  stack: 'PHP · TypeScript · Angular · MySQL · AWS · Azure · GCP',
  linkedin: 'https://www.linkedin.com/in/mohammad-salim-s-s/',
  github: 'https://github.com/moh4b-z',
  nav: [
    { id: 'inicio', label: 'Início' },
    { id: 'sobre', label: 'Sobre' },
    { id: 'trabalho', label: 'Trabalho' },
    { id: 'servicos', label: 'Serviços' },
    { id: RESUME_SECTION.id, label: RESUME_SECTION.navLabel },
  ] satisfies readonly NavItem[],
  socials: [
    {
      label: 'LinkedIn',
      short: 'In',
      href: 'https://www.linkedin.com/in/mohammad-salim-s-s/',
      mark: 'linkedin',
    },
    {
      label: 'GitHub',
      short: 'Gh',
      href: 'https://github.com/moh4b-z',
      mark: 'github',
    },
  ] satisfies readonly SocialLink[],
  about: [
    {
      index: '01',
      title: 'Quem eu sou',
      text: 'Desenvolvedor full stack em São Paulo e graduando em Inteligência e Análise de Dados no SENAI Santo Amaro. Trabalho com PHP, TypeScript, Angular, MySQL e nuvem na AWS, Azure e Google Cloud.',
    },
    {
      index: '02',
      title: 'Minha jornada',
      text: 'Desde janeiro de 2026 sou engenheiro de software estagiário na Alphacode. Atuo na Domino\'s, em aplicações de alto tráfego, e no AJFans, com tabelas grandes, crons e integrações. O técnico em Desenvolvimento de Sistemas no SENAI Jandira foi de 2024 a 2025.',
    },
    {
      index: '03',
      title: 'Como eu trabalho',
      text: 'Da modelagem do banco até a interface. Otimizo consultas MySQL, organizo rotinas automatizadas e mantenho o sistema estável em produção.',
    },
  ] satisfies readonly AboutBlock[],
  milestones: [
    {
      year: '2023',
      title: 'O começo',
      text: 'SESI Carapicuíba. Robótica, lógica e os primeiros programas.',
      tone: 'lead',
    },
    {
      year: '2024',
      title: 'A formação',
      text: 'SENAI Jandira. Web, API, banco e mobile no técnico.',
      tone: 'card',
    },
    {
      year: '2025',
      title: 'Os projetos',
      text: 'OportunyFam, Repórter do meu bairro, Jest e o primeiro app Android.',
      tone: 'side',
    },
    {
      year: '2026',
      title: 'O agora',
      text: 'Alphacode, como engenheiro de software estagiário, e a graduação em análise de dados no SENAI Santo Amaro.',
      tone: 'now',
    },
  ] satisfies readonly Milestone[],
  projects: [
    {
      name: 'OportunyFam',
      year: '2025',
      text: 'TCC do técnico no SENAI Jandira. Coordenei a equipe num sistema com API REST, TypeScript, Node.js, Next.js, Azure e Azure DevOps.',
      tags: ['Next.js', 'Node.js', 'Azure'],
      href: null,
    },
    {
      name: 'Repórter do meu bairro',
      year: '2025',
      text: 'Sistema para registrar problemas do bairro. Liderança de um time de cinco, em quatro semanas, com React, Leaflet e TypeScript.',
      tags: ['React', 'Leaflet', 'TypeScript'],
      href: null,
    },
    {
      name: 'API-Clientes com Jest',
      year: '2025',
      text: 'API REST com serviços, DAOs e testes unitários e de integração em Jest, para validar regra de negócio e resposta.',
      tags: ['Node.js', 'Jest', 'API'],
      href: null,
    },
    {
      name: 'API de estudos',
      year: '2025',
      text: 'Primeiro projeto em React, com uma API em programação orientada a objetos para organizar o material de estudo. Site na Vercel e API no Render.',
      tags: ['React', 'API', 'Vercel'],
      href: 'https://github.com/moh4b-z/api-estudos',
    },
    {
      name: 'App Android',
      year: '2025',
      text: 'Primeiro aplicativo Android, na matéria de Mobile do SENAI Jandira, com Kotlin e Android Studio.',
      tags: ['Kotlin', 'Android'],
      href: null,
    },
    {
      name: 'Analisador de ambiente',
      year: '2025',
      text: 'Protótipo em Python para identificar brilho e cores fortes em imagens, pensado para pessoas com TEA. Primeiro passo no SESI Makerthon.',
      tags: ['Python', 'OpenCV'],
      href: null,
    },
  ] satisfies readonly Project[],
  services: [
    {
      title: 'Web',
      text: 'Interfaces e sistemas em PHP, TypeScript, Angular e Next.js.',
    },
    {
      title: 'Mobile',
      text: 'Aplicativos Android em Kotlin e Jetpack Compose.',
    },
    {
      title: 'APIs e bancos',
      text: 'MySQL em grande volume, consultas avançadas e APIs.',
    },
    {
      title: 'Dados',
      text: 'Leitura e modelo no Power BI, e análise em Python.',
    },
  ] satisfies readonly ServiceItem[],
  skills: [
    'PHP',
    'TypeScript',
    'JavaScript',
    'Python',
    'Kotlin',
    'Angular',
    'Next.js',
    'Jetpack Compose',
    'MySQL',
    'SQL',
    'SQLite',
    'Power BI',
    'AWS',
    'Azure',
    'Google Cloud',
    'Firebase',
    'Git',
  ],
  certificates: [
    {
      title: 'Fundamentos de Computação em Nuvem (AWS re/Start)',
      issuer: 'Escola da Nuvem',
      year: '2026',
      detail: '300 horas',
    },
    {
      title: 'Trilha em Análise de Dados e Power BI',
      issuer: 'Fundação Bradesco',
      year: '2026',
      detail: '50 horas. Banco de dados, Power BI, modelagem e visualização.',
    },
  ] satisfies readonly Certificate[],
  publications: [
    {
      title:
        'Cientista de Dados e Pesquisa: Uma Análise Exploratória do Perfil Profissional e das Tendências do Mercado Global',
      venue: 'VII CoBICET',
      year: '2026',
      text: 'Coautor. Análise de mais de 1.600 registros salariais e profissionais, de 2020 a 2023, com Python, Pandas, Matplotlib e Seaborn.',
    },
  ] satisfies readonly Publication[],
  languages: 'Inglês básico',
} as const;
