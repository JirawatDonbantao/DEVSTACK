import { notFound } from "next/navigation";
import { connection } from "next/server";
import { PrimitiveAudit } from "./primitive-audit";

export const metadata = { title: "UI audit — DEVSTACK", robots: { index: false, follow: false } };

export default async function UIAuditPage() {
  await connection();
  if (process.env.DEVSTACK_UI_AUDIT !== "1") notFound();
  return <PrimitiveAudit />;
}
