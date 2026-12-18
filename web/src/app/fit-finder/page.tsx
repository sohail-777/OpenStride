import type { Metadata } from "next";
import FitFinderClient from "@/components/shop/FitFinderClient";
export const metadata: Metadata = { title: "Fit Finder", description: "Answer four quick questions to find the right OpenStride size and model." };
export default function Page() { return <FitFinderClient />; }
