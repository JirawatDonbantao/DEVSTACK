import { FeaturePreview } from "@/components/common/feature-preview";
export const metadata = { title: "Stack builder — DEVSTACK" };
export default function BuilderPage() { return <FeaturePreview eyebrow="Compose" title="Build your own stack" description="Choose one tool for each responsibility, then review compatibility and share the result." readyItems={["Stable share URL format", "Safe query parsing", "Compatibility contract defined"]} />; }
