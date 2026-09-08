import { EmptyState } from "@/components/common/states";
import { PageIntro } from "@/components/common/page-intro";
export const metadata = { title: "Favorites — DEVSTACK" };
export default function FavoritesPage() { return <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14"><PageIntro eyebrow="Your shortlist" title="Favorites" description="Keep useful technologies and stack templates close without creating an account." /><div className="mt-8"><EmptyState title="No favorites yet" description="Favorite controls arrive with the catalog feature. Your shortlist will stay on this device." action={{ href: "/technologies", label: "Explore technologies" }} /></div></div>; }
