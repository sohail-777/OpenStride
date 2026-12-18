import type { Metadata } from "next";
import ContactClient from "@/components/ContactClient";
export const metadata: Metadata = { title: "Contact us", description: "Questions about fit, orders, warranty or bulk orders? Our team replies within 24 hours." };
export default function Page() { return <ContactClient />; }
