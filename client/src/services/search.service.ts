import { apiRequest } from "./http";

export type MachineSummary = {
  id: number;
  name: string;
  category: string;
  dailyRate: number;
  ownerName: string | null;
  ownerTrustScore: number;
  status: "ACTIVE" | "INACTIVE";
  imageUrl: string | null;
  location: { latitude: number; longitude: number } | null;
  distanceKm?: number;
};

type SearchResponse = { machines: MachineSummary[] };

export const searchService = {
  suggest: (params: { q: string; category?: string }) => {
    const query = new URLSearchParams({ q: params.q });
    if (params.category) query.set("category", params.category);
    return apiRequest<SearchResponse>(`/search/suggest?${query.toString()}`);
  },
  search: (params: { q?: string; category?: string }) => {
    const query = new URLSearchParams();
    if (params.q) query.set("q", params.q);
    if (params.category) query.set("category", params.category);
    const suffix = query.size ? `?${query.toString()}` : "";
    return apiRequest<SearchResponse>(`/search${suffix}`);
  },
};