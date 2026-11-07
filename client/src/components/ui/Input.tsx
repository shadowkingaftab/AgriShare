import { FC, PropsWithChildren } from "react";

export const Input: FC<PropsWithChildren<{ type?: string; label?: string }>> = ({
  children,
  type = "text",
  label,
}) => null;