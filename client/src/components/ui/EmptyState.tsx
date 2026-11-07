import { FC, PropsWithChildren } from "react";

export const EmptyState: FC<PropsWithChildren<{ title?: string; description?: string }>> = ({
  children,
  title,
  description,
}) => null;