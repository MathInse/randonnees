export class Edge {
  #trail;
  #from;
  #to;
  #forward;
  #reverse = null;

  constructor(trail, from, to, forward) {
    this.#trail = trail;
    this.#from = from;
    this.#to = to;
    this.#forward = forward;
  }

  get trailId() {
    return this.#trail.id;
  }

  get from() {
    return this.#from;
  }

  get to() {
    return this.#to;
  }

  get length() {
    return this.#trail.length;
  }

  get ascent() {
    return this.#forward ? this.#trail.ascent : this.#trail.descent;
  }

  get descent() {
    return this.#forward ? this.#trail.descent : this.#trail.ascent;
  }

  get duration() {
    return this.#trail.duration;
  }

  get vertices() {
    return this.#forward ? this.#trail.vertices : Array.from(this.#trail.vertices).reverse();
  }

  get reverse() {
    return this.#reverse;
  }

  setReverse(edge) {
    this.#reverse = edge;
  }
}