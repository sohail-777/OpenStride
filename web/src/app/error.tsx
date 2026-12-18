"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-x py-24 text-center">
      <h1 className="h-display text-3xl">Something went wrong</h1>
      <p className="mt-3 text-navy-500">We hit an unexpected problem. Please try again.</p>
      <button onClick={reset} className="btn btn-primary mt-6">Try again</button>
    </div>
  );
}
