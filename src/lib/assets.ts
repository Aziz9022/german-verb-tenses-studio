/**
 * Resolves a relative asset path using Vite's BASE_URL so paths work both in local dev
 * and when hosted under a GitHub Pages subdirectory (e.g. /repo-name/).
 */
export function assetUrl(relativePath: string): string {
  const rawBase = import.meta.env.BASE_URL || './';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const cleanRel = relativePath.replace(/^\/+/, '');
  return `${base}${cleanRel}`;
}

export function textbookOpsUrl(filename: string): string {
  return assetUrl(`3xnwq2e8_files/ops/${filename.replace(/^\/+/, '')}`);
}

export function textbookRootFileUrl(filename: string): string {
  return assetUrl(`3xnwq2e8_files/${filename.replace(/^\/+/, '')}`);
}
