import { FC, PropsWithChildren } from "react";

export const Badge: FC<PropsWithChildren<{ variant?: "primary" | "secondary" }>> = ({
  children,
  variant = "primary",
}) => null;