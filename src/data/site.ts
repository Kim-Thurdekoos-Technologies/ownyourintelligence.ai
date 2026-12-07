export const SITE = {
  name: 'Own Your Intelligence',
  tagline: 'Essays, open papers, and shared ideas on owned and accountable AI infrastructure.',
  description:
    'Own Your Intelligence publishes open essays and papers exploring why organizations and individuals should own and govern the intelligence they rely on.',
  productionUrl: 'https://ownyourintelligence.ai',
  repoUrl: 'https://github.com/Kim-Thurdekoos-Technologies/ownyourintelligence.ai',
  repoBranch: 'main',
  whitepaperRepoUrl: 'https://github.com/openteams-ai/inthub-whitepaper',
  whitepaperPdfUrl:
    'https://github.com/openteams-ai/inthub-whitepaper/releases/latest/download/Intelligence_Hub_Whitepaper.pdf',
} as const;

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Essays', href: '/essays/' },
  { label: 'Papers', href: '/papers/' },
  { label: 'White Paper', href: '/whitepaper' },
] as const;

export function githubEditUrl(repoRelativePath: string, kind: 'file' | 'dir' = 'file'): string {
  const normalized = repoRelativePath.replace(/^\/+/, '');
  const action = kind === 'dir' ? 'tree' : 'edit';
  return `${SITE.repoUrl}/${action}/${SITE.repoBranch}/${normalized}`;
}
