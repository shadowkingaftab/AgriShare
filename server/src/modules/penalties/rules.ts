export const penaltyRules = [
  {
    type: "LATE_RETURN" as const,
    amount: 0,
    description: "1.5 times the hourly rate for every started hour after the return time",
  },
  {
    type: "DAMAGE" as const,
    amount: 0,
    description: "Damage fees are assessed by the machine owner and tied to the booking",
  },
  {
    type: "NO_SHOW" as const,
    amount: 0,
    description: "No-show fees require an admin review",
  },
];