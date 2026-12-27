import Link from 'next/link';

export default function ResourceNotFound() {
  return (
    <>
      <h1>404: Equipment not found</h1>
      <p className="mb-4">We have no equipment with that id.</p>
      <Link href="/resources" className="button">Back to equipment</Link>
    </>
  );
}
