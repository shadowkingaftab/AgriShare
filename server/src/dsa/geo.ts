/**
 * Geographic utility functions.
 * Time complexity: O(1) for simple calculations
 * Space complexity: O(1) for constant-space operations
 */
export const geo = {
  haversine(latitudeA: number, longitudeA: number, latitudeB: number, longitudeB: number) {
    const earthRadiusKm = 6371;
    const radians = (degrees: number) => (degrees * Math.PI) / 180;
    const latitudeDelta = radians(latitudeB - latitudeA);
    const longitudeDelta = radians(longitudeB - longitudeA);
    const a =
      Math.sin(latitudeDelta / 2) ** 2 +
      Math.cos(radians(latitudeA)) *
        Math.cos(radians(latitudeB)) *
        Math.sin(longitudeDelta / 2) ** 2;
    const normalized = Math.min(1, Math.max(0, a));
    return 2 * earthRadiusKm * Math.atan2(Math.sqrt(normalized), Math.sqrt(1 - normalized));
  },

  distance(latitudeA: number, longitudeA: number, latitudeB: number, longitudeB: number) {
    return this.haversine(latitudeA, longitudeA, latitudeB, longitudeB);
  },
};