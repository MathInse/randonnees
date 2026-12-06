export const HIKING_TYPES = Object.freeze(['Alpinwanderweg', 'Bergwanderweg', 'Wanderweg', 'Andere']);

export class Trail {
  #id;
  #hikingType;
  #vertices;
  #length = 0;
  #ascent = 0;
  #descent = 0;

  constructor(id, hikingType, vertices) {
    if (!Number.isInteger(id)) {
      throw new Error('Identifiant de chemin invalide : ' + id);
    }
    if (hikingType !== null && !HIKING_TYPES.includes(hikingType)) {
      throw new Error('Type de chemin inconnu : ' + hikingType);
    }
    if (!Array.isArray(vertices) || vertices.length < 2) {
      throw new Error('Géométrie invalide pour le chemin ' + id);
    }
    this.#id = id;
    this.#hikingType = hikingType;
    this.#vertices = Object.freeze(Array.from(vertices));
    for (let i = 1; i < vertices.length; i++) {
      const previous = vertices[i - 1];
      const current = vertices[i];
      this.#length = this.#length + Math.hypot(current.e - previous.e, current.n - previous.n);
      const difference = current.h - previous.h;
      if (difference > 0) {
        this.#ascent = this.#ascent + difference;
      } else {
        this.#descent = this.#descent - difference;
      }
    }
  }

  get id() {
    return this.#id;
  }

  get hikingType() {
    return this.#hikingType;
  }

  get vertices() {
    return this.#vertices;
  }

  get length() {
    return this.#length;
  }

  get ascent() {
    return this.#ascent;
  }

  get descent() {
    return this.#descent;
  }

  get duration() {
    return Math.max(1, Math.ceil(this.#length / 70 + (this.#ascent + this.#descent) / 5));
  }
}