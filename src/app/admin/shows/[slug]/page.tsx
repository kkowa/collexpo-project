import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/admin-header";
import { ShowForm } from "@/components/admin/show-form";
import { BackLink } from "@/components/ui/back-link";
import { requireAdmin } from "@/lib/auth";
import { getShow } from "@/lib/data";

export const metadata: Metadata = {
  title: "Edit show",
  robots: { index: false },
};

export default async function EditShowPage({
  params,
}: PageProps<"/admin/shows/[slug]">) {
  await requireAdmin();
  const { slug } = await params;
  const show = await getShow(slug);
  if (!show) notFound();

  return (
    <>
      <AdminHeader />
      <main className="mx-auto w-full max-w-[800px] flex-1 px-6 pt-10 pb-20 lg:pt-15">
        <BackLink href="/admin/shows">Shows</BackLink>
        <h1 className="mt-2 mb-6 type-heading text-h1 lg:text-display-l">
          Edit {show.name}
        </h1>
        <ShowForm show={show} />
      </main>
    </>
  );
}
