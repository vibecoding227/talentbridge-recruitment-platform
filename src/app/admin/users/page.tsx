import { ReadOnlyNotice } from "@/components/admin/read-only-notice";
import { PageHeading } from "@/components/layout/page-heading";
import { getAdminUsers } from "@/lib/admin/queries";

export default async function AdminUsersPage() {
  const users = await getAdminUsers();
  return (
    <>
      <PageHeading
        eyebrow="Platform accounts"
        title="Users"
        description="A limited operational overview with no account mutation controls."
      />
      <ReadOnlyNotice />
      <div className="overflow-x-auto rounded-[12px] border border-stone-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs tracking-wide text-stone-500 uppercase">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Role</th>
              <th className="p-4">Onboarding</th>
              <th className="p-4">Created</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr
                className="border-b border-stone-100 last:border-0"
                key={user.user_id as string}
              >
                <td className="p-4 font-medium">
                  {user.full_name as string}
                  {user.is_demo ? (
                    <span className="ml-2 rounded-full bg-blue-50 px-2 py-1 text-xs text-blue-700">
                      Demo
                    </span>
                  ) : null}
                </td>
                <td className="p-4 capitalize">
                  {user.account_role as string}
                </td>
                <td className="p-4">
                  {user.onboarding_completed ? "Complete" : "Pending"}
                </td>
                <td className="p-4 text-stone-500">
                  {new Date(user.created_at as string).toLocaleDateString(
                    "en-GB",
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
