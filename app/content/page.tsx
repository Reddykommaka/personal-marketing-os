import { Sidebar } from "@/components/layout/sidebar";
import { ContentList } from "@/components/content/content-list";
import { getContentItems } from "@/lib/data/content";

export default async function ContentPage() {
  const content = await getContentItems();

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <header className="border-b border-[var(--line)] px-4 py-4 md:px-7">
          <h1 className="text-lg font-semibold">Content</h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Plan, create, schedule, publish, and manage your content.
          </p>
        </header>

        <div className="p-4 md:p-7">
          <ContentList initialContent={content} />
        </div>
      </main>
    </div>
  );
}
