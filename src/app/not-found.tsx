import Link from "next/link";

export default function NotFound() {
  return (
    <section className="wrap grid notfound">
      <div className="notfound__text">
        <h1 className="t-section">This page isn&rsquo;t here.</h1>
        <p className="t-lead">It may have moved, or the address may have a small typo.</p>
        <Link href="/" className="link link-arrow">
          Back to the beginning
        </Link>
      </div>
    </section>
  );
}
