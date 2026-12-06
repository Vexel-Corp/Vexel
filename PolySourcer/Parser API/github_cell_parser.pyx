# cython: language_level=3, boundscheck=False, wraparound=False, cdivision=True
from libc.stdint cimport uint32_t, uint64_t, uint8_t, int32_t
from libc.stdlib cimport malloc, free
import urllib.request
import json

cdef struct CCellularNode:
    uint32_t cell_id
    uint32_t parent_id
    uint8_t organelle_type
    float x, y, z
    float radius

cdef class GitHubCellParser:
    cdef CCellularNode* nodes
    cdef uint32_t node_count
    cdef object path_to_id

    def __cinit__(self, uint32_t capacity=65536):
        self.nodes = <CCellularNode*>malloc(capacity * sizeof(CCellularNode))
        self.node_count = 0
        self.path_to_id = {"": 0}

    def __dealloc__(self):
        if self.nodes != NULL:
            free(self.nodes)

    cdef uint32_t _register_cell(self, uint32_t parent, uint8_t kind, float r):
        cdef uint32_t idx = self.node_count
        self.nodes[idx].cell_id = idx
        self.nodes[idx].parent_id = parent
        self.nodes[idx].organelle_type = kind
        self.nodes[idx].x = <float>(idx % 16) * 0.35
        self.nodes[idx].y = <float>(idx // 16) * 0.35
        self.nodes[idx].z = 0.0
        self.nodes[idx].radius = r
        self.node_count += 1
        return idx

    def fetch_and_reconstruct(self, str owner, str repo, str token=""):
        cdef str url = f"https://api.github.com/repos/{owner}/{repo}/commits?per_page=100"
        req = urllib.request.Request(url, headers={"User-Agent": "PolySourcer"})
        if token:
            req.add_header("Authorization", f"Bearer {token}")
        with urllib.request.urlopen(req) as resp:
            commits = json.loads(resp.read().decode("utf-8"))
        self._register_cell(0, 0, 2.5)
        for commit in reversed(commits):
            sha = commit["sha"]
            c_url = f"https://api.github.com/repos/{owner}/{repo}/commits/{sha}"
            c_req = urllib.request.Request(c_url, headers={"User-Agent": "PolySourcer"})
            if token:
                c_req.add_header("Authorization", f"Bearer {token}")
            with urllib.request.urlopen(c_req) as c_resp:
                detail = json.loads(c_resp.read().decode("utf-8"))
            for f in detail.get("files", []):
                fname = f["filename"]
                if fname not in self.path_to_id:
                    self.path_to_id[fname] = self._register_cell(0, 1 if "/" in fname else 2, 0.8)
        return self.node_count
      
