import { Link } from 'react-router-dom'
import { useLaLocura } from '../state/LaLocuraContext'
import { useSettings, type Settings } from '../state/SettingsContext'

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
  const { settings, update, reset, persist, setPersist } = useSettings()
  const { setPercent } = useLaLocura()

  return (
    <div className="flex flex-col gap-6 rounded-3xl bg-white p-6 shadow">
      <h2 className="text-3xl font-bold">Settings</h2>

      <section className="flex flex-col gap-3">
        <h3 className="text-xl font-bold">Presentation</h3>
        <NumberField
          label="Timer length (minutes)"
          value={settings.timerMinutes}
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
            checked={settings.micEnabled}
            onChange={(e) => update({ micEnabled: e.target.checked })}
          />
          <span>
            Listen during Presentation (sound is measured, never recorded)
          </span>
        </label>
        <label className="flex items-center justify-between gap-4">
          <span>Sensitivity ({settings.micSensitivity})</span>
          <input
            type="range"
            min={0}
            max={100}
            aria-label="Microphone sensitivity"
            value={settings.micSensitivity}
            onChange={(e) => update({ micSensitivity: Number(e.target.value) })}
          />
        </label>
        <NumberField
          label="Seconds of loud noise before the % drops"
          value={settings.micLoudSeconds}
          min={1}
          max={60}
          onChange={(n) => update({ micLoudSeconds: n })}
        />
        <NumberField
          label="Seconds of quiet before the % rises"
          value={settings.micQuietSeconds}
          min={1}
          max={120}
          onChange={(n) => update({ micQuietSeconds: n })}
        />
        <NumberField
          label="Quiet reward (points)"
          value={settings.micQuietStep}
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
              value={settings.labels[key]}
              onChange={(e) =>
                update({
                  labels: { ...settings.labels, [key]: e.target.value },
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
          value={settings.startPercent}
          min={0}
          max={100}
          onChange={(n) => update({ startPercent: n })}
        />
        <NumberField
          label="Positive button changes by"
          value={settings.positiveStep}
          min={1}
          max={50}
          onChange={(n) => update({ positiveStep: n })}
        />
        <NumberField
          label="Negative button changes by"
          value={settings.negativeStep}
          min={1}
          max={50}
          onChange={(n) => update({ negativeStep: n })}
        />
        <button
          onClick={() => setPercent(settings.startPercent)}
          className="self-start rounded-full bg-purple-100 px-4 py-1 font-semibold"
        >
          Reset current % to {settings.startPercent}
        </button>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-xl font-bold">Randomizer</h3>
        <label className="flex items-center justify-between gap-4">
          <span>La Locura spots on the wheel</span>
          <select
            value={settings.duckSlots}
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
            checked={persist}
            onChange={(e) => setPersist(e.target.checked)}
          />
          <span>
            Remember settings and students on this device (up to 3 months)
          </span>
        </label>
        <p className="text-sm text-gray-600">
          Off by default: everything is forgotten when the tab is closed.
        </p>
      </section>

      <div className="flex items-center justify-between">
        <Link to="/hub" className="underline">
          Back to menu
        </Link>
        <button onClick={reset} className="rounded-full bg-gray-200 px-4 py-1">
          Restore defaults
        </button>
      </div>
    </div>
  )
}
