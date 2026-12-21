import { useState } from 'react'
import { behaviors, type Student } from './types'

const initial: Student[] = [
  { id: '1', name: 'Ana', emoji: '🦊', score: 0 },
  { id: '2', name: 'Leo', emoji: '🐻', score: 0 },
  { id: '3', name: 'Mia', emoji: '🐰', score: 0 },
  { id: '4', name: 'Sam', emoji: '🐼', score: 0 },
]

export function Board() {
  const [students, setStudents] = useState(initial)

  const give = (id: string, delta: number) =>
    setStudents((list) =>
      list.map((s) => (s.id === id ? { ...s, score: s.score + delta } : s)),
    )

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {students.map((s) => (
        <section
          key={s.id}
          data-testid="student-card"
          className="rounded-2xl bg-white p-4 text-center shadow"
        >
          <div className="text-5xl">{s.emoji}</div>
          <h3 className="mt-1 text-lg font-bold">{s.name}</h3>
          <p data-testid="score" className="text-3xl font-extrabold">
            {s.score}
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-1">
            {behaviors.map((b) => (
              <button
                key={b.label}
                onClick={() => give(s.id, b.delta)}
                className={`rounded-full px-2 py-1 text-sm font-semibold ${
                  b.delta > 0
                    ? 'bg-green-200 hover:bg-green-300'
                    : 'bg-red-200 hover:bg-red-300'
                }`}
              >
                {b.emoji} {b.label}
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
