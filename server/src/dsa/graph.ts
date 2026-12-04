/**
 * Graph data structure.
 * Time complexity: O(V + E) for BFS/DFS
 * Space complexity: O(V + E) for adjacency list
 */
export class Graph {
  private adjList: Map<string, { vertex: string; weight: number }[]>;

  constructor() {
    this.adjList = new Map();
  }

  addVertex(v: string): void {
    if (!this.adjList.has(v)) this.adjList.set(v, []);
  }

  addEdge(v1: string, v2: string, weight = 1): void {
    if (!Number.isFinite(weight) || weight < 0) {
      throw new RangeError("Edge weight must be a non-negative finite number");
    }
    this.addVertex(v1);
    this.addVertex(v2);
    this.setEdge(v1, v2, weight);
    this.setEdge(v2, v1, weight);
  }

  getNeighbors(vertex: string) {
    return this.adjList.get(vertex) ?? [];
  }

  get vertices(): string[] {
    return [...this.adjList.keys()];
  }

  private setEdge(from: string, to: string, weight: number) {
    const neighbors = this.adjList.get(from)!;
    const existing = neighbors.find((edge) => edge.vertex === to);
    if (existing) existing.weight = weight;
    else neighbors.push({ vertex: to, weight });
  }
}