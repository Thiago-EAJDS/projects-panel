import type { Dictionary } from './pt.ts';

export const en: Dictionary = {
  meta: {
    defaultDescription: 'Open-source project showcase by Thiago Araújo: downloads, source code and docs.',
  },
  a11y: {
    skipToContent: 'Skip to content',
    mainNav: 'Main navigation',
    languageSwitch: 'Language',
    breadcrumb: 'Breadcrumb',
  },
  nav: {
    home: 'Home',
    projects: 'Projects',
    support: 'Support',
    about: 'About',
    contact: 'Contact',
    privacy: 'Privacy',
    legal: 'Legal notice',
    switchTo: 'Português',
  },
  footer: {
    privacyPreferences: 'Privacy preferences',
    rights: 'Open-source projects; see each one for its license.',
  },
  ad: {
    label: 'Advertisements',
  },
  pages: {
    home: {
      title: 'Open-source projects',
      description: 'Open-source tools and apps to download and learn from.',
      featured: 'Featured',
      allProjects: 'See all projects',
    },
    projects: {
      title: 'Projects',
      description: 'Every published open-source project.',
      empty: 'No projects published yet.',
    },
    project: {
      download: 'Download',
      repository: 'Source on GitHub',
      version: 'Version',
      updatedAt: 'Updated on',
      license: 'License',
      platforms: 'Platforms',
      tags: 'Tags',
      screenshots: 'Screenshots',
      status: { ativo: 'Active', beta: 'Beta', arquivado: 'Archived' },
    },
    support: {
      title: 'Support',
      description: 'Help keep the projects alive with a donation via Pix or PayPal.',
      intro: 'The projects are free. If one helped you, any amount helps keep everything running.',
      pixTitle: 'Pix (Brazil)',
      pixKey: 'Pix key (random)',
      pixCopyPaste: 'Pix copy-and-paste code',
      pixQrLabel: 'Pix QR code for a donation to',
      pixReceiver: 'Receiver',
      paypalTitle: 'PayPal',
      paypalLink: 'Donate with PayPal',
      paypalQrAlt: 'PayPal donation QR code',
    },
    about: {
      title: 'About',
      description: 'Who maintains these projects and why.',
    },
    contact: {
      title: 'Contact',
      description: 'Reach me by email or on GitHub.',
      email: 'Email',
      github: 'GitHub',
    },
    privacy: {
      title: 'Privacy policy',
      description: 'How this site handles data, cookies and ads.',
    },
    legal: {
      title: 'Legal notice',
      description: 'Terms of use, disclaimer and trademarks.',
    },
    notFound: {
      title: 'Page not found',
      description: 'The address you visited does not exist.',
      back: 'Back to home',
    },
  },
  platforms: {
    windows: 'Windows',
    linux: 'Linux',
    macos: 'macOS',
    android: 'Android',
    ios: 'iOS',
    web: 'Web',
    cli: 'Command line',
  },
};
