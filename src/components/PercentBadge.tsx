import { useLaLocura } from '../state/LaLocuraContext'

export function PercentBadge() {
  const { percent } = useLaLocura()
  return (
    <div
      data-testid="percent"
      aria-label={`La Locura chance ${percent} percent`}
      className="rounded-full bg-purple-600 px-4 py-1 text-lg font-extrabold text-white"
    >
      <img
        src={`${import.meta.env.BASE_URL}img/duck.jpg`}
        alt=""
        className="mr-1 inline h-7 w-7 rounded-full"
      />
      {percent}%
    </div>
  )
}
