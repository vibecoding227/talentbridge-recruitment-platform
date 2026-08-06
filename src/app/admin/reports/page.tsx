import { ReadOnlyNotice } from "@/components/admin/read-only-notice";
import { PageHeading } from "@/components/layout/page-heading";
import { getAdminReports } from "@/lib/admin/queries";

export default async function AdminReportsPage() {
  const reports = await getAdminReports();
  return (
    <>
      <PageHeading
        eyebrow="Safety overview"
        title="Reports and flags"
        description="Inspect submitted reports without resolution or moderation mutations."
      />
      <ReadOnlyNotice />
      <div className="space-y-3">
        {reports.length ? (
          reports.map((report) => {
            const reporter = report.reporter as unknown as {
              full_name: string;
            };
            return (
              <article
                className="rounded-[12px] border border-stone-200 bg-white p-5"
                key={report.id as string}
              >
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">{report.reason as string}</h2>
                    <p className="mt-1 text-sm text-stone-500">
                      {String(report.target_type)} report by{" "}
                      {reporter.full_name}
                    </p>
                  </div>
                  <span className="h-fit rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold capitalize">
                    {report.status as string}
                  </span>
                </div>
                {report.details ? (
                  <p className="mt-4 text-sm leading-6 text-stone-600">
                    {report.details as string}
                  </p>
                ) : null}
              </article>
            );
          })
        ) : (
          <p className="rounded-[12px] border border-dashed border-stone-300 p-8 text-center text-sm text-stone-600">
            No reports submitted.
          </p>
        )}
      </div>
    </>
  );
}
