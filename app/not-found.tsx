import Link from "next/link";
import { Accent } from "@/components/section-title";

export default function NotFound() {
  return (
    <main className="shell flex min-h-dvh flex-col items-start justify-center section-space gap-6">
      <h1 className="heading-3 max-w-[680px] md:heading-2">This page does not <Accent>exist</Accent></h1>
      <p className="body-3 max-w-[52ch] text-mute">The link may be old or mistyped. Everything on this site lives on the home page.</p>
      <Link href="/" className="btn btn-primary">Go to the home page</Link>
    </main>
  );
}
