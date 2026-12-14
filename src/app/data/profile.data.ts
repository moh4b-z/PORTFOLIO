/**
 * Texto do portfólio, a partir do que está público no LinkedIn.
 * Quando tiver foto, e-mail ou mais projetos, o ajuste fica neste arquivo.
 */

export interface NavItem {
  id: string;
  label: string;
}

export interface SocialLink {
  label: string;
  short: string;
  href: string;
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
}

export const PROFILE = {
  name: 'Mohammad Salim',
  fullName: 'Mohammad Salim Soares Silva',
  givenName: 'Mohammad',
  surname: 'Salim',
  familyName: 'Soares Silva',
  role: 'Desenvolvedor full stack e analista de dados',
  location: 'São Paulo, Brasil',
  lead: 'Desenvolvedor full stack focado em criar soluções web e mobile funcionais e escaláveis.',
  stack: 'PHP · TypeScript · Kotlin · Node.js · SQL · Azure · AWS',
  linkedin: 'https://www.linkedin.com/in/mohammad-salim-s-s/',
  github: 'https://github.com/moh4b-z',
  nav: [
    { id: 'inicio', label: 'Início' },
    { id: 'sobre', label: 'Sobre' },
    { id: 'trabalho', label: 'Trabalho' },
    { id: 'servicos', label: 'Serviços' },
  ] satisfies readonly NavItem[],
  socials: [
    {
      label: 'LinkedIn',
      short: 'In',
      href: 'https://www.linkedin.com/in/mohammad-salim-s-s/',
    },
    {
      label: 'GitHub',
      short: 'Gh',
      href: 'https://github.com/moh4b-z',
    },
  ] satisfies readonly SocialLink[],
  about: [
    {
      index: '01',
      title: 'Quem eu sou',
      text: 'Desenvolvedor full stack e analista de dados em São Paulo. Trabalho com PHP, TypeScript, Kotlin e Node.js, bancos SQL Server e MySQL, e com Azure DevOps e AWS.',
    },
    {
      index: '02',
      title: 'Minha jornada',
      text: 'No SESI Carapicuíba entrei na robótica da FIRST LEGO League e da Olimpíada Brasileira de Robótica, com C++ e sistemas embarcados. De 2024 a 2025 fiz o técnico em Desenvolvimento de Sistemas no SENAI Jandira. Em 2026 comecei o desenvolvimento de software na Alphacode IT Solutions, em Barueri, e o CST em Inteligência e Análise de Dados no SENAI Suíço-Brasileira.',
    },
    {
      index: '03',
      title: 'Como eu trabalho',
      text: 'Gosto do sistema inteiro: requisito, arquitetura, interface, API, banco, teste e entrega. Uso Git, Scrum e Kanban. Teste e clareza no código fazem parte do produto.',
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
      text: 'Alphacode IT Solutions e a graduação em análise de dados.',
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
      text: 'Interfaces com TypeScript, Angular, React e Next.js.',
    },
    {
      title: 'Mobile',
      text: 'Aplicativos Android em Kotlin.',
    },
    {
      title: 'APIs e bancos',
      text: 'Serviços em Node.js e PHP, MySQL e SQL Server, com teste automatizado.',
    },
    {
      title: 'Dados',
      text: 'Modelo e leitura no Power BI, e experimentos em Python.',
    },
  ] satisfies readonly ServiceItem[],
  skills: [
    'PHP',
    'TypeScript',
    'Kotlin',
    'Node.js',
    'Angular',
    'React',
    'Next.js',
    'MySQL',
    'SQL Server',
    'Azure DevOps',
    'AWS',
    'Power BI',
    'Python',
    'Jest',
    'Git',
  ],
  certificates: [
    {
      title: 'Introdução à análise de dados com Power BI',
      issuer: 'Fundação Bradesco',
      year: '2026',
    },
    {
      title: 'Modelando dados no Power BI',
      issuer: 'Fundação Bradesco',
      year: '2026',
    },
    {
      title: 'Administrando banco de dados',
      issuer: 'Fundação Bradesco',
      year: '2026',
    },
    {
      title: 'Introdução à programação orientada a objetos',
      issuer: 'Fundação Bradesco',
      year: '2026',
    },
  ] satisfies readonly Certificate[],
  languages: 'Português nativo · espanhol profissional · inglês básico',
} as const;
