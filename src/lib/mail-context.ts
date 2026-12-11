import { createContext, useContext } from "react";

interface MailContextValue {
  composeEmail: (recipientEmail: string) => void;
}

export const MailContext = createContext<MailContextValue | null>(null);

export function useMail(): MailContextValue {
  const mailContextValue = useContext(MailContext);
  if (!mailContextValue) {
    throw new Error("useMail must be used inside MailProvider");
  }
  return mailContextValue;
}
