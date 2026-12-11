import { createContext, useContext } from "react";

export interface MailContextValue {
  compose: (email: string) => void;
}

export const MailContext = createContext<MailContextValue | null>(null);

export function useMail(): MailContextValue {
  const context = useContext(MailContext);
  if (!context) {
    throw new Error("useMail must be used inside MailProvider");
  }
  return context;
}
