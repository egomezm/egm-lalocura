import { Link } from 'react-router-dom'

export function ComingSoon({ title }: { title: string }) {
  return (
    <div className="py-10 text-center">
      <h2 className="text-3xl font-bold">{title}</h2>
      <p className="mt-2 text-lg">Coming soon!</p>
      <Link to="/hub" className="mt-4 inline-block underline">
        Back to menu
      </Link>
    </div>
  )
}
