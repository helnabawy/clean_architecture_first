import Link from 'next/link'

/** Rendered without tenant context, so it speaks both languages. */
export default function NotFound() {
  return (
    <main id="main" className="wrap lost">
      <h1 className="display">This page is not on the chart.</h1>
      <p lang="ar" dir="rtl">
        هذه الصفحة غير موجودة.
      </p>
      <p>
        <Link className="btn btn--line" href="/">
          Back to the home page
        </Link>
      </p>
    </main>
  )
}
