import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg space-y-4 py-16 text-center">
      <h1 className="font-display text-3xl font-bold">Off the route map</h1>
      <p className="text-slate-400">That page or flight offer isn’t available. Offers regenerate from live search, so an old link may have expired.</p>
      <Link href="/" className="btn-primary">Back to search</Link>
    </div>
  );
}
