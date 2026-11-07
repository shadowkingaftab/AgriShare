import { FC, PropsWithChildren } from "react";

export const Toast: FC<PropsWithChildren<{ type: "success" | "error"; duration?: number }>> = ({
  children,
  type,
  duration = 3000,
}) => null;