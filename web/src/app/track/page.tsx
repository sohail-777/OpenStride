import type { Metadata } from "next";
import { Suspense } from "react";
import TrackClient from "@/components/orders/TrackClient";
export const metadata: Metadata = { title: "Track your order" };
export default function Page() { return <Suspense><TrackClient /></Suspense>; }
