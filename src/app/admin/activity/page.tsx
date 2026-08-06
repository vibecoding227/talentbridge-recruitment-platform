import { ReadOnlyNotice } from "@/components/admin/read-only-notice";
import { PageHeading } from "@/components/layout/page-heading";
import { getAdminActivity } from "@/lib/admin/queries";

export default async function AdminActivityPage() {
  const activity = await getAdminActivity();
  return (
    <>
      <PageHeading
        eyebrow="Recent events"
        title="Platform activity"
        description="Metadata-only activity. Private message bodies, CV contents and employer notes are excluded."
      />
      <ReadOnlyNotice />
      <ol className="space-y-3">
        {activity.map((item) => (
          <li
            className="rounded-[12px] border border-stone-200 bg-white p-4"
            key={item.id}
          >
            <p className="text-sm font-medium">{item.label}</p>
            <time className="mt-1 block text-xs text-stone-500">
              {new Date(item.at).toLocaleString("en-GB")}
            </time>
          </li>
        ))}
      </ol>
    </>
  );
}
