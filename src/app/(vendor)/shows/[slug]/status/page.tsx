import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ApplicationStatusView } from "@/components/application/application-status-view";
import { getApplication, getShow } from "@/lib/data";

export const metadata: Metadata = { title: "Application status" };

export default async function StatusPage({
  params,
}: PageProps<"/shows/[slug]/status">) {
  const { slug } = await params;
  const [show, application] = await Promise.all([
    getShow(slug),
    getApplication(slug),
  ]);

  if (!show) notFound();
  if (!application) redirect(`/shows/${slug}/apply`);

  return <ApplicationStatusView show={show} application={application} />;
}
