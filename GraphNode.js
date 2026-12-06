export class GraphNode {
  #e;
  #n;
  #edges = [];

  constructor(e, n) {
    this.#e = e;
    this.#n = n;
  }

  get e() {
    return this.#e;
  }

  get n() {
    return this.#n;
  }

  get edges() {
    return this.#edges;
  }

  addEdge(edge) {
    this.#edges.push(edge);
  }
}