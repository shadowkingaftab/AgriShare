import { FC, PropsWithChildren } from "react";

export const Button: FC<PropsWithChildren<{ variant?: "primary" | "secondary"; disabled?: boolean }>> = ({
  children,
  variant = "primary",
  disabled = false,
}) => null;