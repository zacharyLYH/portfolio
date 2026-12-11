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
  const hasCoarsePointer = useMediaQuery(
    "(pointer: coarse) and (max-width: 900px)",
  );
  const isLandscape = useMediaQuery("(orientation: landscape)");
  const [composerRecipientEmail, setComposerRecipientEmail] = useState<
    string | null
  >(null);

  const closeComposer = useCallback(
    () => setComposerRecipientEmail(null),
    [],
  );
  const composeEmail = useCallback(
    (recipientEmail: string) => setComposerRecipientEmail(recipientEmail),
    [],
  );

  useEffect(() => {
    document.documentElement.classList.toggle(
      "mail-open",
      composerRecipientEmail !== null,
    );
    return () => document.documentElement.classList.remove("mail-open");
  }, [composerRecipientEmail]);

  const mailContextValue = useMemo(() => ({ composeEmail }), [composeEmail]);

  // The compose surface is a portrait UI, so on a landscape phone it stays
  // hidden until the phone is upright. The editor is already landscape there.
  const needsPortraitForComposer =
    hasCoarsePointer && isLandscape && composerRecipientEmail !== null;
  const needsLandscapeForEditor =
    hasCoarsePointer && !isLandscape && composerRecipientEmail === null;

  return (
    <MailContext.Provider value={mailContextValue}>
      {children}
      {composerRecipientEmail !== null ? (
        <MailComposer
          recipientEmail={composerRecipientEmail}
          isComposerHidden={needsPortraitForComposer}
          onCloseComposer={closeComposer}
        />
      ) : null}
      {needsPortraitForComposer ? (
        <OrientationPrompt
          promptDirection="portrait"
          onCancelComposer={closeComposer}
        />
      ) : needsLandscapeForEditor ? (
        <OrientationPrompt promptDirection="landscape" />
      ) : null}
    </MailContext.Provider>
  );
}
