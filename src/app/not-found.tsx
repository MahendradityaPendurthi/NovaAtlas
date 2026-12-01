import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[80svh] max-w-xl flex-col items-center justify-center px-5 pt-24 text-center">
      <h1 className="font-serif text-7xl">
        Lost in <em className="text-gold">space.</em>
      </h1>
      <p className="mt-4 text-lg text-ink/75">This page drifted off when the site was rebuilt.</p>
      <Link href="/" className="pill glass mt-8">
        Back to Earth
      </Link>
    </div>
  );
}
