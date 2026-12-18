import { Suspense } from "react";
import type { Metadata } from "next";
import RegisterForm from "@/components/auth/RegisterForm";
export const metadata: Metadata = { title: "Create account" };
export default function Page() { return <Suspense><RegisterForm /></Suspense>; }
