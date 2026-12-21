import { Link } from 'react-router-dom'

export function Landing() {
  return (
    <div className="flex flex-col items-center gap-6 py-10 text-center">
      <div className="text-7xl">🐶🏍️</div>
      <h2 className="text-4xl font-extrabold">Welcome to La Locura</h2>
      <p className="max-w-xl text-xl">
        A playful classroom helper that gives live, visual feedback so students
        stay quiet, attentive and well-behaved. Good behavior brings the
        classroom to life, and the closer we get to La Locura, the more likely
        our special friend appears!
      </p>
      <Link
        to="/hub"
        className="rounded-full bg-purple-600 px-10 py-4 text-2xl font-bold text-white hover:bg-purple-700"
      >
        Let&apos;s go!
      </Link>
    </div>
  )
}
