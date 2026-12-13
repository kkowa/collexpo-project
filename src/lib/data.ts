import * as mock from "./mock-data";

// The app's only data access. These are async so that each body can become a
// PostgreSQL query without changing any page.

export async function getShows() {
  return mock.shows;
}

export async function getShow(slug: string) {
  return mock.shows.find((show) => show.slug === slug);
}

export async function getApplications() {
  return mock.applications;
}

export async function getApplication(showSlug: string) {
  return mock.applications.find((item) => item.showSlug === showSlug);
}

export async function getNotifications() {
  return mock.notifications;
}

export async function getFloorPlan(showSlug: string) {
  void showSlug; // Every show shares one sample plan for now.
  return mock.floorPlan;
}
