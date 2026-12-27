import { AppShell } from "@/components/shell";

export const metadata = { title: "Workspace" };

export default function WorkspaceLayout({ children }) {
  return <AppShell>{children}</AppShell>;
}
