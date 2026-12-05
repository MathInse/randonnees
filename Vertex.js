function isBetween(value, min, max) {
  return Number.isFinite(value) && value >= min && value <= max;
}

export class Vertex {
  #e;
  #n;
  #h;

  constructor(e, n, h) {
    if (!isBetween(e, 2480000, 2850000) || !isBetween(n, 1050000, 1310000) || !isBetween(h, -200, 5000)) {
      throw new Error('Sommet hors du domaine HKoord : ' + e + ', ' + n + ', ' + h);
    }
    this.#e = e;
    this.#n = n;
    this.#h = h;
  }

  get e() {
    return this.#e;
  }

  get n() {
    return this.#n;
  }

  get h() {
    return this.#h;
  }
}