/** The book that should land on the shelf with a short animation, once. */
let landing: string | null = null;

export function setLanding(id: string) { landing = id; }

export function takeLanding(): string | null {
  const id = landing;
  landing = null;
  return id;
}
