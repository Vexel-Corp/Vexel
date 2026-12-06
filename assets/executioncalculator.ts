// ==========================================
// 1. VEXEL DATA STRUCTURES & AST INTERFACES
// ==========================================

export type VexelFileRole = 'ENTRY_POINT' | 'MODULE' | 'CONFIG' | 'ISOLATED';

export interface VexelFile {
  path: string;
  content: string;
}

export interface ExecutionNode {
  filePath: string;
  role: VexelFileRole;
  imports: string[];
  hasTopLevelExecution: boolean;
  entryFunctions: string[];
  executionWeight: number; // Complexity/cost score
  dependenciesResolved: boolean;
}

export interface ExecutionPlan {
  entryPoints: string[];
  executionOrder: string[];
  circularDependencies: string[][];
  totalEstimatedCost: number;
  nodeMap: Map<string, ExecutionNode>;
}

// ==========================================
// 2. VEXEL EXECUTION DETECTOR ENGINE
// ==========================================

export class VexelExecutionDetector {
  private files: Map<string, VexelFile> = new Map();
  private nodes: Map<string, ExecutionNode> = new Map();

  // Regex signatures tailored for Vexel syntax
  private readonly IMPORT_REGEX = /^\s*(?:use|import)\s+["'](.+?)["']/gm;
  private readonly MAIN_FN_REGEX = /\bfn\s+(?:main|start|init)\s*\(/;
  private readonly TOP_LEVEL_EXEC_REGEX = /^(?!\s*(?:fn|struct|enum|type|use|import|\/\/|#))[^\s{}]+.*$/gm;

  constructor(projectFiles: VexelFile[]) {
    for (const file of projectFiles) {
      this.files.set(this.normalizePath(file.path), file);
    }
  }

  /**
   * Main calculation pipeline: Scans all files, builds graph, detects cycles,
   * and outputs the exact execution sequence.
   */
  public calculateExecutionPlan(): ExecutionPlan {
    this.nodes.clear();

    // Step 1: Parse every file in the workspace
    for (const [path, file] of this.files.entries()) {
      const node = this.analyzeFile(path, file.content);
      this.nodes.set(path, node);
    }

    // Step 2: Detect Entry Points
    const entryPoints = this.identifyEntryPoints();

    // Step 3: Detect Circular Dependencies & Calculate Topological Order
    const { order, cycles } = this.resolveExecutionOrder(entryPoints);

    // Step 4: Calculate Total Execution Weight
    const totalEstimatedCost = order.reduce((sum, path) => {
      return sum + (this.nodes.get(path)?.executionWeight || 0);
    }, 0);

    return {
      entryPoints,
      executionOrder: order,
      circularDependencies: cycles,
      totalEstimatedCost,
      nodeMap: this.nodes,
    };
  }

  /**
   * Parses a single Vexel file to extract imports, entry functions, and top-level calls.
   */
  private analyzeFile(filePath: string, content: string): ExecutionNode {
    const imports: string[] = [];
    let match: RegExpExecArray | null;

    // Reset regex state and extract dependencies
    this.IMPORT_REGEX.lastIndex = 0;
    while ((match = this.IMPORT_REGEX.exec(content)) !== null) {
      imports.push(this.resolveImportPath(filePath, match[1]));
    }

    // Check for explicit entry functions (e.g., fn main())
    const entryFunctions: string[] = [];
    if (this.MAIN_FN_REGEX.test(content)) {
      entryFunctions.push('main');
    }

    // Check for executable statements outside of declarations
    const topLevelMatches = content.match(this.TOP_LEVEL_EXEC_REGEX) || [];
    const hasTopLevelExecution = topLevelMatches.length > 0;

    // Determine initial file role
    let role: VexelFileRole = 'MODULE';
    if (filePath.endsWith('.vx.json') || filePath.endsWith('vexel.config')) {
      role = 'CONFIG';
    } else if (entryFunctions.length > 0 || hasTopLevelExecution) {
      role = 'ENTRY_POINT';
    } else if (imports.length === 0) {
      role = 'ISOLATED';
    }

    // Calculate heuristic execution weight based on lines, imports, and active calls
    const lineCount = content.split('\n').length;
    const executionWeight =
      lineCount * 1 +
      imports.length * 5 +
      topLevelMatches.length * 10 +
      entryFunctions.length * 20;

    return {
      filePath,
      role,
      imports,
      hasTopLevelExecution,
      entryFunctions,
      executionWeight,
      dependenciesResolved: false,
    };
  }

  /**
   * Filters files that can initiate program execution.
   */
  private identifyEntryPoints(): string[] {
    const entries: string[] = [];

    for (const [path, node] of this.nodes.entries()) {
      if (node.role === 'ENTRY_POINT') {
        entries.push(path);
      }
    }

    // Prioritize standard 'main.vx' or 'index.vx' if multiple entry points exist
    return entries.sort((a, b) => {
      if (a.endsWith('main.vx')) return -1;
      if (b.endsWith('main.vx')) return 1;
      return a.localeCompare(b);
    });
  }

  /**
   * Performs a Depth-First Search (DFS) topological sort to calculate
   * the exact order files must execute so dependencies load before callers.
   */
  private resolveExecutionOrder(entryPoints: string[]): {
    order: string[];
    cycles: string[][];
  } {
    const visited = new Set<string>();
    const visiting = new Set<string>();
    const order: string[] = [];
    const cycles: string[][] = [];

    const visit = (currentPath: string, pathStack: string[]) => {
      if (visiting.has(currentPath)) {
        const cycleStart = pathStack.indexOf(currentPath);
        cycles.push([...pathStack.slice(cycleStart), currentPath]);
        return;
      }

      if (visited.has(currentPath)) return;

      const node = this.nodes.get(currentPath);
      if (!node) return; // External or missing file

      visiting.add(currentPath);
      pathStack.push(currentPath);

      for (const depPath of node.imports) {
        visit(depPath, pathStack);
      }

      pathStack.pop();
      visiting.delete(currentPath);
      visited.add(currentPath);
      node.dependenciesResolved = true;
      order.push(currentPath);
    };

    // Traverse starting from calculated entry points
    for (const entry of entryPoints) {
      visit(entry, []);
    }

    return { order, cycles };
  }

  private normalizePath(p: string): string {
    return p.replace(/\\/g, '/').replace(/^\.\//, '');
  }

  private resolveImportPath(currentFile: string, importTarget: string): string {
    const dir = currentFile.includes('/')
      ? currentFile.substring(0, currentFile.lastIndexOf('/'))
      : '';
    const rawPath = dir ? `${dir}/${importTarget}` : importTarget;
    return this.normalizePath(rawPath.endsWith('.vx') ? rawPath : `${rawPath}.vx`);
  }
}

// ==========================================
// 3. USAGE EXAMPLE
// ==========================================

const projectWorkspace: VexelFile[] = [
  {
    path: 'src/math.vx',
    content: `
      fn add(a: int, b: int) -> int {
        return a + b
      }
    `,
  },
  {
    path: 'src/logger.vx',
    content: `
      use "math"
      fn log_sum(x: int, y: int) {
        let res = add(x, y)
      }
    `,
  },
  {
    path: 'src/main.vx',
    content: `
      use "logger"
      
      fn main() {
        log_sum(10, 20)
      }
    `,
  },
  {
    path: 'src/unused_helper.vx',
    content: `
      fn helper() {}
    `,
  },
];

const detector = new VexelExecutionDetector(projectWorkspace);
const plan = detector.calculateExecutionPlan();

console.log('Detected Entry Points:', plan.entryPoints);
console.log('Calculated Execution Order:', plan.executionOrder);
console.log('Circular Dependencies:', plan.circularDependencies);
console.log('Total Execution Cost:', plan.totalEstimatedCost);
                    
