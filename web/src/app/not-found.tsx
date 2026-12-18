import Link from "next/link";
import ProductArt from "@/components/ProductArt";

export default function NotFound() {
  return (
    <div className="container-x flex flex-col items-center py-24 text-center">
      <div className="h-48 w-48"><ProductArt art="headphones" color="#C3D0E6" /></div>
      <p className="eyebrow mt-6">Error 404</p>
      <h1 className="h-display mt-2 text-4xl">That route is off the map</h1>
      <p className="mt-3 max-w-md text-navy-500">The page you are looking for does not exist or has moved. Let us get you back on track.</p>
      <div className="mt-8 flex gap-3"><Link href="/" className="btn btn-primary">Back home</Link><Link href="/shop" className="btn btn-outline">Browse shop</Link></div>
    </div>
  );
}
