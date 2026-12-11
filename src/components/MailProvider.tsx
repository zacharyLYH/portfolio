import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { MailComposer } from "./MailComposer";
import { OrientationPrompt } from "./OrientationPrompt";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { MailContext } from "@/lib/mail-context";

export function MailProvider({ children }: { children: ReactNode }) {
  const mobile = useMediaQuery("(pointer: coarse) and (max-width: 900px)");
  const landscape = useMediaQuery("(orientation: landscape)");
  const [to, setTo] = useState<string | null>(null);

  const close = useCallback(() => setTo(null), []);
  const compose = useCallback((email: string) => setTo(email), []);

  useEffect(() => {
    document.documentElement.classList.toggle("mail-open", to !== null);
    return () => document.documentElement.classList.remove("mail-open");
  }, [to]);

  const value = useMemo(() => ({ compose }), [compose]);

  // The compose surface is a portrait UI, so on a landscape phone it stays
  // hidden until the phone is upright. The editor is already landscape there.
  const needsPortrait = mobile && landscape && to !== null;
  const needsLandscape = mobile && !landscape && to === null;
  const composerHidden = mobile && landscape;

  return (
    <MailContext.Provider value={value}>
      {children}
      {to !== null ? (
        <MailComposer to={to} hidden={composerHidden} onClose={close} />
      ) : null}
      {needsPortrait ? (
        <OrientationPrompt direction="portrait" onCancel={close} />
      ) : needsLandscape ? (
        <OrientationPrompt direction="landscape" />
      ) : null}
    </MailContext.Provider>
  );
}
