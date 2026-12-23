const BASE = 'https://fakestoreapi.com';

async function getJson(path) {
  const response = await fetch(`${BASE}${path}`, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${path}`);
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error(`Unexpected response for ${path}`);
  return data;
}

export const getProducts = () => getJson('/products');
export const getCategories = () => getJson('/products/categories');
