export const mapTileProvider = {
  // Configure VITE_MAP_TILE_URL and VITE_MAP_TILE_ATTRIBUTION for a production provider.
  url: import.meta.env.VITE_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: import.meta.env.VITE_MAP_TILE_ATTRIBUTION || '&copy; OpenStreetMap contributors',
};
