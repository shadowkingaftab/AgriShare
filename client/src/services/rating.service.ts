import { apiRequest } from "./http";

export const ratingService = {
  createRating: (input: {
    bookingId: number;
    rating: 1 | 2 | 3 | 4 | 5;
    comment?: string | null;
  }) =>
    apiRequest<{ id: number; bookingId: number; rating: number; createdAt: string }>(
      "/ratings",
      { method: "POST", body: JSON.stringify(input) },
    ),
};