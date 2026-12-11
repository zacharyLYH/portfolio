import { EditorShell } from "./components/EditorShell";
import { MailProvider } from "./components/MailProvider";

export default function App() {
  return (
    <div className="app-host">
      <MailProvider>
        <EditorShell />
      </MailProvider>
    </div>
  );
}
