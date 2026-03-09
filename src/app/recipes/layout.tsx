import { AppShell } from "@/components/layout/app-shell";

export default function RecipesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
