/** UI strings, pt-BR. Shape is the contract: en.ts must match it (typed via Dictionary). */
export const pt = {
  meta: {
    defaultDescription: 'Vitrine de projetos open-source de Thiago Araújo: downloads, código e documentação.',
  },
  a11y: {
    skipToContent: 'Pular para o conteúdo',
    mainNav: 'Navegação principal',
    languageSwitch: 'Idioma',
    breadcrumb: 'Trilha de navegação',
  },
  nav: {
    home: 'Início',
    projects: 'Projetos',
    support: 'Apoie',
    about: 'Sobre',
    contact: 'Contato',
    privacy: 'Privacidade',
    legal: 'Aviso legal',
    switchTo: 'English',
  },
  footer: {
    privacyPreferences: 'Preferências de privacidade',
    rights: 'Projetos open-source; veja a licença de cada um.',
  },
  ad: {
    label: 'Publicidade',
  },
  pages: {
    home: {
      title: 'Projetos open-source',
      description: 'Ferramentas e aplicativos open-source para baixar e estudar.',
      featured: 'Em destaque',
      allProjects: 'Ver todos os projetos',
    },
    projects: {
      title: 'Projetos',
      description: 'Todos os projetos open-source publicados.',
      empty: 'Nenhum projeto publicado ainda.',
    },
    project: {
      download: 'Baixar',
      repository: 'Código no GitHub',
      version: 'Versão',
      updatedAt: 'Atualizado em',
      license: 'Licença',
      platforms: 'Plataformas',
      tags: 'Tags',
      screenshots: 'Capturas de tela',
      status: { ativo: 'Ativo', beta: 'Beta', arquivado: 'Arquivado' },
    },
    support: {
      title: 'Apoie',
      description: 'Ajude a manter os projetos com uma doação via Pix ou PayPal.',
      intro: 'Os projetos são gratuitos. Se algum te ajudou, qualquer valor ajuda a manter tudo no ar.',
      pixTitle: 'Pix',
      pixKey: 'Chave Pix (aleatória)',
      pixCopyPaste: 'Pix copia e cola',
      pixQrLabel: 'QR Code Pix para doação a',
      pixReceiver: 'Recebedor',
      paypalTitle: 'PayPal',
      paypalLink: 'Doar com PayPal',
      paypalQrAlt: 'QR Code do PayPal para doação',
    },
    about: {
      title: 'Sobre',
      description: 'Quem mantém estes projetos e por quê.',
    },
    contact: {
      title: 'Contato',
      description: 'Fale comigo por e-mail ou pelo GitHub.',
      email: 'E-mail',
      github: 'GitHub',
    },
    privacy: {
      title: 'Política de privacidade',
      description: 'Como este site trata dados, cookies e anúncios.',
    },
    legal: {
      title: 'Aviso legal',
      description: 'Termos de uso, isenção de responsabilidade e marcas.',
    },
    notFound: {
      title: 'Página não encontrada',
      description: 'O endereço acessado não existe.',
      back: 'Voltar ao início',
    },
  },
  platforms: {
    windows: 'Windows',
    linux: 'Linux',
    macos: 'macOS',
    android: 'Android',
    ios: 'iOS',
    web: 'Web',
    cli: 'Linha de comando',
  },
};

type Widen<T> = T extends string ? string : { [K in keyof T]: Widen<T[K]> };
export type Dictionary = Widen<typeof pt>;
