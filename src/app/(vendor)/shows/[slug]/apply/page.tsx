import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ApplicationForm } from "@/components/application/application-form";
import { getApplication, getShow } from "@/lib/data";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Apply for a table" };

export default async function ApplyPage({
  params,
}: PageProps<"/shows/[slug]/apply">) {
  const { slug } = await params;
  const [show, application, session] = await Promise.all([
    getShow(slug),
    getApplication(slug),
    getSession(),
  ]);

  if (!show) notFound();
  if (!session) redirect("/sign-in");
  if (application) redirect(`/shows/${slug}/status`);
  if (!show.applicationsOpen) redirect("/shows");

  return <ApplicationForm show={show} vendor={session.vendor} />;
}
