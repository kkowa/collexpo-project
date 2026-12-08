import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { TablePicker } from "@/components/floor-plan/table-picker";
import { requireSignIn } from "@/lib/auth";
import { getApplication, getFloorPlan, getHold, getShow } from "@/lib/data";
import { parseTableSelection } from "@/lib/table-selection";

export const metadata: Metadata = { title: "Pick your tables" };

export default async function TablesPage({
  params,
  searchParams,
}: PageProps<"/shows/[slug]/tables">) {
  await requireSignIn();
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const [show, application, rows, hold] = await Promise.all([
    getShow(slug),
    getApplication(slug),
    getFloorPlan(slug),
    getHold(slug),
  ]);

  if (!show) notFound();
  if (application?.status !== "approved") redirect(`/shows/${slug}/status`);

  const limit = application.tableCount;
  const { available, taken } = parseTableSelection(query.tables, rows, limit);
  const initial = query.tables ? available : (hold?.tables ?? []);

  return (
    <TablePicker
      key={String(query.tables)}
      show={show}
      rows={rows}
      limit={limit}
      initialIds={initial.map((table) => table.id)}
      conflictId={taken[0]?.id}
    />
  );
}
