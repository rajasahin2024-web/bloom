/**
 * /setup route — the wizard itself is rendered here; the SetupGate parent
 * already redirected configured installs to /admin.
 */
import { SetupWizard } from "@/components/setup/SetupWizard";
import "@/styles/fma.css";
import "@/styles/wizard.css";

export function SetupPage() {
  return <SetupWizard />;
}
