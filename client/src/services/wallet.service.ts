import { apiRequest } from "./http";

export type Wallet = {
  id: number;
  userId: number;
  balance: number;
  totalTopup: number;
  totalSpent: number;
  ledger?: {
    id: number;
    type: string;
    amount: number;
    description: string | null;
    createdAt: string;
  }[];
};

export const walletService = {
  getWallet: () => apiRequest<Wallet>("/wallet"),
  topupWallet: (amount: number) =>
    apiRequest<Wallet>("/wallet/topup", {
      method: "POST",
      body: JSON.stringify({ amount }),
    }),
};