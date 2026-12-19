import Link from "next/link";

export default function NotFound() {
  return (
    <section className="wrap simple-page">
      <div className="simple-page__text">
        <h1 className="t-page">This page isn&rsquo;t here.</h1>
        <p className="t-lead">It may have moved, or the address may have a typo.</p>
        <Link href="/" className="btn btn--secondary">
          Back to the homepage
        </Link>
      </div>
    </section>
  );
}
