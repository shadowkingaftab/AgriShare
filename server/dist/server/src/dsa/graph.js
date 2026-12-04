"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Graph = void 0;
/**
 * Graph data structure.
 * Time complexity: O(V + E) for BFS/DFS
 * Space complexity: O(V + E) for adjacency list
 */
class Graph {
    adjList;
    constructor() {
        this.adjList = new Map();
        throw new Error("NOT_IMPLEMENTED");
    }
    addVertex(v) {
        throw new Error("NOT_IMPLEMENTED");
    }
    addEdge(v1, v2) {
        throw new Error("NOT_IMPLEMENTED");
    }
}
exports.Graph = Graph;
