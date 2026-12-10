import { EditorShell } from "./components/EditorShell";
import { RotateCue } from "./components/RotateCue";

export default function App() {
  return (
    <div className="app-host">
      <EditorShell />
      <RotateCue />
    </div>
  );
}
