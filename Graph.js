import { GraphNode } from './GraphNode.js';
import { Edge } from './Edge.js';

export class Graph {
  #nodes = new Map();

  constructor(trails) {
    for (const trail of trails) {
      const first = trail.vertices[0];
      const last = trail.vertices[trail.vertices.length - 1];
      const start = this.#getOrCreateNode(first.e, first.n);
      const end = this.#getOrCreateNode(last.e, last.n);
      const forward = new Edge(trail, start, end, true);
      const backward = new Edge(trail, end, start, false);
      forward.setReverse(backward);
      backward.setReverse(forward);
      start.addEdge(forward);
      end.addEdge(backward);
    }
  }

  #getOrCreateNode(e, n) {
    const key = e + ',' + n;
    if (!this.#nodes.has(key)) {
      this.#nodes.set(key, new GraphNode(e, n));
    }
    return this.#nodes.get(key);
  }

  get nodes() {
    return Array.from(this.#nodes.values());
  }

  getNodeAt(e, n) {
    return this.#nodes.get(e + ',' + n) || null;
  }

  getNearestNode(e, n) {
    let nearest = null;
    let nearestDistance = Infinity;
    for (const node of this.#nodes.values()) {
      const distance = Math.hypot(node.e - e, node.n - n);
      if (distance < nearestDistance) {
        nearest = node;
        nearestDistance = distance;
      }
    }
    return nearest;
  }
}