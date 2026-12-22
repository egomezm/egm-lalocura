import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStudents } from '../state/StudentsContext'
import { buildStudents, detectNameColumn, type Row } from '../state/roster'

export function UploadPage() {
  const { students, setStudents, clear } = useStudents()
  const [rows, setRows] = useState<Row[] | null>(null)
  const [nameCol, setNameCol] = useState(0)
  const [extraCols, setExtraCols] = useState<number[]>([])
  const [error, setError] = useState('')

  const extraKeys = [...new Set(students.flatMap((s) => Object.keys(s.extra)))]

  const headers = (rows?.[0] ?? []).map((h, i) =>
    h == null || String(h).trim() === '' ? `Column ${i + 1}` : String(h).trim(),
  )

  async function onFile(file: File | undefined) {
    if (!file) return
    setError('')
    try {
      const { readSheet } = await import('read-excel-file/browser')
      const data = (await readSheet(file)) as Row[]
      if (data.length < 2)
        throw new Error(
          'The sheet needs a header row and at least one student.',
        )
      setRows(data)
      setNameCol(detectNameColumn((data[0] ?? []).map((h) => String(h ?? ''))))
      setExtraCols([])
    } catch (e) {
      setRows(null)
      setError(
        e instanceof Error
          ? e.message
          : 'Could not read that file. Use an .xlsx file.',
      )
    }
  }

  const preview = rows ? buildStudents(rows, nameCol, extraCols) : []

  return (
    <div className="flex flex-col gap-6 card p-6">
      <h2 className="text-3xl font-bold">Students</h2>

      <section className="flex flex-col gap-2">
        <h3 className="text-xl font-bold">Upload roster (.xlsx)</h3>
        <input
          type="file"
          accept=".xlsx"
          aria-label="Roster file"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        <a
          href={`${import.meta.env.BASE_URL}sample-roster.xlsx`}
          download
          className="underline"
        >
          Download an example spreadsheet
        </a>
        {error && (
          <p role="alert" className="text-pink-400">
            {error}
          </p>
        )}
      </section>

      {rows && (
        <section className="flex flex-col gap-3">
          <label className="flex items-center gap-2">
            <span>Name column:</span>
            <select
              value={nameCol}
              onChange={(e) => {
                const c = Number(e.target.value)
                setNameCol(c)
                setExtraCols((x) => x.filter((i) => i !== c))
              }}
              className="rounded border p-1"
            >
              {headers.map((h, i) => (
                <option key={i} value={i}>
                  {h}
                </option>
              ))}
            </select>
          </label>
          <fieldset className="flex flex-wrap gap-4">
            <legend>Also keep:</legend>
            {headers.map((h, i) =>
              i === nameCol ? null : (
                <label key={i} className="flex items-center gap-1">
                  <input
                    type="checkbox"
                    checked={extraCols.includes(i)}
                    onChange={(e) =>
                      setExtraCols((x) =>
                        e.target.checked ? [...x, i] : x.filter((c) => c !== i),
                      )
                    }
                  />
                  {h}
                </label>
              ),
            )}
          </fieldset>
          <p>
            {preview.length} students:{' '}
            {preview
              .slice(0, 5)
              .map((s) => s.preferredName)
              .join(', ')}
            {preview.length > 5 ? '…' : ''}
          </p>
          <button
            onClick={() => {
              setStudents(preview)
              setRows(null)
            }}
            className="self-start btn px-6 py-2 font-bold text-white"
          >
            Save roster
          </button>
        </section>
      )}

      <section className="flex flex-col gap-2">
        <h3 className="text-xl font-bold">
          Current roster ({students.length})
        </h3>
        {students.length === 0 ? (
          <p>No students yet.</p>
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl border border-white/20">
              <table data-testid="roster" className="w-full text-left">
                <thead className="bg-white/10">
                  <tr>
                    <th className="px-3 py-2">ID</th>
                    <th className="px-3 py-2">Preferred Name</th>
                    {extraKeys.map((k) => (
                      <th key={k} className="px-3 py-2">
                        {k}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.id} className="border-t border-white/10">
                      <td className="px-3 py-1">{s.id}</td>
                      <td className="px-3 py-1">{s.preferredName}</td>
                      {extraKeys.map((k) => (
                        <td key={k} className="px-3 py-1">
                          {s.extra[k] ?? ''}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button onClick={clear} className="self-start btn-soft px-4 py-1">
              Clear roster
            </button>
          </>
        )}
      </section>

      <Link to="/hub" className="underline">
        Back to menu
      </Link>
    </div>
  )
}
