import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLaLocura } from '../state/LaLocuraContext'
import {
  DEFAULT_SETTINGS,
  useSettings,
  type Settings,
} from '../state/SettingsContext'

function NumberField(props: {
  label: string
  value: number
  min: number
  max: number
  onChange: (n: number) => void
}) {
  return (
    <label className="flex items-center justify-between gap-4">
      <span>{props.label}</span>
      <input
        type="number"
        min={props.min}
        max={props.max}
        value={props.value}
        onChange={(e) => {
          const n = Number(e.target.value)
          if (Number.isFinite(n))
            props.onChange(Math.min(props.max, Math.max(props.min, n)))
        }}
        className="w-24 rounded border p-1 text-right"
      />
    </label>
  )
}

const labelFields: { key: keyof Settings['labels']; title: string }[] = [
  { key: 'raisedHand', title: 'Positive button 1' },
  { key: 'quietFocus', title: 'Positive button 2' },
  { key: 'interrupting', title: 'Negative button 1' },
  { key: 'offTask', title: 'Negative button 2' },
]

export function SettingsPage() {
  const { settings, save, persist, setPersist } = useSettings()
  const { setPercent } = useLaLocura()
  const [draft, setDraft] = useState(settings)
  const [persistDraft, setPersistDraft] = useState(persist)
  const [justSaved, setJustSaved] = useState(false)

  const dirty =
    JSON.stringify(draft) !== JSON.stringify(settings) ||
    persistDraft !== persist

  function update(patch: Partial<Settings>) {
    setDraft((d) => ({ ...d, ...patch }))
    setJustSaved(false)
  }

  function onSave() {
    save(draft)
    setPersist(persistDraft)
    setJustSaved(true)
  }

  return (
    <div className="flex flex-col gap-6 rounded-3xl bg-white p-6 shadow">
      <h2 className="text-3xl font-bold">Settings</h2>

      <section className="flex flex-col gap-3">
        <h3 className="text-xl font-bold">Presentation</h3>
        <NumberField
          label="Timer length (minutes)"
          value={draft.timerMinutes}
          min={1}
          max={120}
          onChange={(n) => update({ timerMinutes: n })}
        />
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="text-xl font-bold">Microphone</h3>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={draft.micEnabled}
            onChange={(e) => update({ micEnabled: e.target.checked })}
          />
          <span>
            Listen during Presentation (sound is measured, never recorded)
          </span>
        </label>
        <label className="flex items-center justify-between gap-4">
          <span>Sensitivity ({draft.micSensitivity})</span>
          <input
            type="range"
            min={0}
            max={100}
            aria-label="Microphone sensitivity"
            value={draft.micSensitivity}
            onChange={(e) => update({ micSensitivity: Number(e.target.value) })}
          />
        </label>
        <NumberField
          label="Seconds of loud noise before the % drops"
          value={draft.micLoudSeconds}
          min={1}
          max={60}
          onChange={(n) => update({ micLoudSeconds: n })}
        />
        <NumberField
          label="Seconds of quiet before the % rises"
          value={draft.micQuietSeconds}
          min={1}
          max={120}
          onChange={(n) => update({ micQuietSeconds: n })}
        />
        <NumberField
          label="Quiet reward (points)"
          value={draft.micQuietStep}
          min={0}
          max={20}
          onChange={(n) => update({ micQuietStep: n })}
        />
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="text-xl font-bold">Button labels</h3>
        {labelFields.map(({ key, title }) => (
          <label key={key} className="flex items-center justify-between gap-4">
            <span>{title}</span>
            <input
              type="text"
              maxLength={20}
              value={draft.labels[key]}
              onChange={(e) =>
                update({
                  labels: { ...draft.labels, [key]: e.target.value },
                })
              }
              className="w-48 rounded border p-1"
            />
          </label>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="text-xl font-bold">La Locura chance</h3>
        <NumberField
          label="Starting %"
          value={draft.startPercent}
          min={0}
          max={100}
          onChange={(n) => update({ startPercent: n })}
        />
        <NumberField
          label="Positive button changes by"
          value={draft.positiveStep}
          min={1}
          max={50}
          onChange={(n) => update({ positiveStep: n })}
        />
        <NumberField
          label="Negative button changes by"
          value={draft.negativeStep}
          min={1}
          max={50}
          onChange={(n) => update({ negativeStep: n })}
        />
        <button
          onClick={() => setPercent(draft.startPercent)}
          className="self-start rounded-full bg-purple-100 px-4 py-1 font-semibold"
        >
          Reset current % to {draft.startPercent}
        </button>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-xl font-bold">Randomizer</h3>
        <label className="flex items-center justify-between gap-4">
          <span>La Locura spots on the wheel</span>
          <select
            value={draft.duckSlots}
            onChange={(e) => update({ duckSlots: Number(e.target.value) })}
            className="w-24 rounded border p-1"
          >
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-xl font-bold">Storage</h3>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={persistDraft}
            onChange={(e) => {
              setPersistDraft(e.target.checked)
              setJustSaved(false)
            }}
          />
          <span>
            Remember settings and students on this device (up to 3 months)
          </span>
        </label>
        <p className="text-sm text-gray-600">
          Off by default: everything is forgotten when the tab is closed.
        </p>
      </section>

      <div className="sticky bottom-2 flex items-center gap-4 rounded-full bg-purple-50 p-3 shadow">
        <button
          onClick={onSave}
          disabled={!dirty}
          className="rounded-full bg-purple-600 px-8 py-2 text-xl font-bold text-white disabled:opacity-50"
        >
          Save
        </button>
        <span role="status" className="text-sm text-gray-700">
          {dirty
            ? 'You have unsaved changes.'
            : justSaved
              ? 'Saved ✓'
              : 'All changes saved.'}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <Link to="/hub" className="underline">
          Back to menu
        </Link>
        <button
          onClick={() => update(DEFAULT_SETTINGS)}
          className="rounded-full bg-gray-200 px-4 py-1"
        >
          Restore defaults
        </button>
      </div>
    </div>
  )
}
