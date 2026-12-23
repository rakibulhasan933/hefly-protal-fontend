import { redirect } from "next/navigation";

export default async function LegacyTrackRedirectPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const qs = new URLSearchParams();
  if (typeof sp.order === "string" && sp.order.trim()) {
    qs.set("order", sp.order.trim());
  }
  if (typeof sp.phone === "string" && sp.phone.trim()) {
    qs.set("phone", sp.phone.trim());
  }
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  redirect(`/track-order${suffix}`);
}
