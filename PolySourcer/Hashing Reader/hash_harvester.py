import urllib.request
import json

def harvest_repo_hashes(owner: str, repo: str, branch: str = "main") -> list[dict]:
    url = f"https://github.com{owner}/{repo}/git/trees/{branch}?recursive=1"
    req = urllib.request.Request(url, headers={"User-Agent": "Vexel-PolySourcer/1.0"})
    
    with urllib.request.urlopen(req) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
        
    nodes = []
    for item in payload.get("tree", []):
        nodes.append({
            "path": item["path"],
            "sha": item["sha"],
            "mode": item["mode"],
            "size": item.get("size", 0)
        })
    return nodes
  
