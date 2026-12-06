export interface RepoHashNode {
  path: string;
  sha: string;
  mode: string;
  size: number;
}

export async function harvestRepoHashes(
  owner: string,
  repo: string,
  branch = "main"
): Promise<RepoHashNode[]> {
  const url = `https://github.com{owner}/${repo}/git/trees/${branch}?recursive=1`;
  const response = await fetch(url, {
    headers: { "User-Agent": "Vexel-PolySourcer/1.0" },
  });

  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const payload = await response.json();

  return (payload.tree || []).map((item: any) => ({
    path: item.path,
    sha: item.sha,
    mode: item.mode,
    size: item.size ?? 0,
  }));
}
