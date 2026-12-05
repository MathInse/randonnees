export const HIKING_TYPES = Object.freeze(['Alpinwanderweg', 'Bergwanderweg', 'Wanderweg', 'Andere']);

export class Trail {
  #id;
  #hikingType;
  #vertices;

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
}