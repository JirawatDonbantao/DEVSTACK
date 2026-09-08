import { FeaturePreview } from "@/components/common/feature-preview";
export const metadata = { title: "About — DEVSTACK" };
export default function AboutPage() { return <FeaturePreview eyebrow="Why DEVSTACK" title="Decisions before dependencies" description="DEVSTACK helps developers understand what a tool is for, when it fits, and what it trades away before a project becomes expensive to change." readyItems={["English-first product voice", "Context over rankings", "No login or AI dependency in MVP"]} />; }
