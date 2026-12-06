export class Loop {
  #edges;
  #duration = 0;
  #length = 0;
  #ascent = 0;

  constructor(edges) {
    this.#edges = Object.freeze(Array.from(edges));
    for (const edge of edges) {
      this.#duration = this.#duration + edge.duration;
      this.#length = this.#length + edge.length;
      this.#ascent = this.#ascent + edge.ascent;
    }
  }

  get edges() {
    return this.#edges;
  }

  get duration() {
    return this.#duration;
  }

  get length() {
    return this.#length;
  }

  get ascent() {
    return this.#ascent;
  }

  get trailCount() {
    return new Set(this.#edges.map((edge) => edge.trailId)).size;
  }
}