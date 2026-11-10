import { EmptyState } from "@/components/common/states";
export default function NotFound() { return <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6"><EmptyState headingLevel={1} title="This page is not in the stack" description="The address may have changed, or this technology has not been added yet." action={{ href: "/", label: "Return home" }} /></div>; }
