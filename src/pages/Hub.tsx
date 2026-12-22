import { Link } from 'react-router-dom'

const sections = [
  { to: '/presentation', icon: '🎬', label: 'Presentation' },
  { to: '/randomizer', icon: '🎡', label: 'Randomizer' },
  { to: '/upload', icon: '📋', label: 'Students' },
  { to: '/settings', icon: '⚙️', label: 'Settings' },
]

export function Hub() {
  return (
    <div className="grid grid-cols-2 gap-6 py-6">
      {sections.map((s) => (
        <Link
          key={s.to}
          to={s.to}
          className="flex flex-col items-center gap-2 card p-8 transition hover:scale-105 hover:border-pink-400"
        >
          <span className="text-7xl">{s.icon}</span>
          <span className="text-2xl font-extrabold text-cyan-200">
            {s.label}
          </span>
        </Link>
      ))}
    </div>
  )
}
