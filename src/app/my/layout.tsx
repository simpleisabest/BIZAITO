import type { ReactNode } from "react";
import { MemberWorkspaceShell } from "@/components/my/member-workspace-shell";

export default function MyLayout({ children }: { children: ReactNode }) {
  return <MemberWorkspaceShell>{children}</MemberWorkspaceShell>;
}
