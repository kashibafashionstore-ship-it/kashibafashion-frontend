import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function PageHeader({ title }) {
  return (
    <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-gray-200 bg-white px-3 py-2">
      <Link
        to="/"
        aria-label="Back to billing"
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 active:bg-gray-100"
      >
        <ArrowLeft size={20} />
      </Link>
      <h1 className="text-base font-bold">{title}</h1>
    </header>
  )
}
