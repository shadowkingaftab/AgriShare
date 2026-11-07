import { FC, PropsWithChildren } from "react";

export const SearchBar: FC<PropsWithChildren<{ placeholder?: string }>> = ({
  children,
  placeholder = "Search",
}) => null;