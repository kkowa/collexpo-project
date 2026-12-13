import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ApplicationForm } from "@/components/application/application-form";
import { getApplication, getShow } from "@/lib/data";
import { requireVendor } from "@/lib/auth";

export const metadata: Metadata = { title: "Apply for a table" };

export default async function ApplyPage({
  params,
}: PageProps<"/shows/[slug]/apply">) {
  const vendor = await requireVendor();
  const { slug } = await params;
  const [show, application] = await Promise.all([
    getShow(slug),
    getApplication(slug),
  ]);

  if (!show) notFound();
  if (application) redirect(`/shows/${slug}/status`);
  if (!show.applicationsOpen) redirect("/shows");

  return <ApplicationForm show={show} vendor={vendor} />;
}
