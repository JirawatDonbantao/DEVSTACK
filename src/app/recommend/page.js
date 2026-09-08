import { FeaturePreview } from "@/components/common/feature-preview";
export const metadata = { title: "Find my stack — DEVSTACK" };
export default function RecommendPage() { return <FeaturePreview eyebrow="Recommend" title="Find a stack that fits" description="Answer a few practical questions and receive deterministic recommendations with reasons and trade-offs." readyItems={["Weighted scoring tested", "Project profiles defined", "Top-three result contract"]} />; }
