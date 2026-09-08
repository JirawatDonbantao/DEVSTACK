"use client";

import { RouteError } from "@/components/common/route-error";

export default function Error({ retry }) {
  return <RouteError retry={retry} />;
}
