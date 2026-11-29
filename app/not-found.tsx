import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wrap">
      <div className="ph">
        <h1>Page not found</h1>
        <p>This page may have moved. Try <Link href="/">This Week</Link>, <Link href="/streaming-now">Streaming Now</Link> or search.</p>
      </div>
    </div>
  );
}
