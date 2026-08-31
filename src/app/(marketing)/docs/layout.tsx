import { DocsSidebar } from "./docs-sidebar";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-6xl gap-10 px-6 pb-24">
      <DocsSidebar />
      <div className="min-w-0 flex-1 pb-10">{children}</div>
    </div>
  );
}
