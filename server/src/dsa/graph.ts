/**
 * Graph data structure.
 * Time complexity: O(V + E) for BFS/DFS
 * Space complexity: O(V + E) for adjacency list
 */
export class Graph {
  private adjList: Map<string, string[]>;

  constructor() {
    this.adjList = new Map();
    throw new Error("NOT_IMPLEMENTED");
  }

  addVertex(v: string): void {
    throw new Error("NOT_IMPLEMENTED");
  }

  addEdge(v1: string, v2: string): void {
    throw new Error("NOT_IMPLEMENTED");
  }
}