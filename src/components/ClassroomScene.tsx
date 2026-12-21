const base = import.meta.env.BASE_URL

export function ClassroomScene({ percent }: { percent: number }) {
  const t = percent / 100
  const stars = Math.floor(percent / 20)
  const plantSize = 1.5 + t * 4.5

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      <img
        src={`${base}img/classroom.jpg`}
        alt=""
        className="h-full w-full object-cover transition-[filter] duration-700"
        style={{
          filter: `brightness(${0.2 + t * 0.8}) saturate(${t * 1.5})`,
        }}
      />
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: t * 0.55,
          mixBlendMode: 'multiply',
          background:
            'linear-gradient(180deg, #7dd3fc 0%, #fde68a 55%, #86efac 100%)',
        }}
      />
      <div
        data-testid="overlays"
        className="pointer-events-none absolute inset-0"
      >
        {percent >= 25 && (
          <div
            className="absolute bottom-[26%] left-[6%] transition-all duration-700"
            style={{ fontSize: `${plantSize}rem` }}
          >
            🌱
          </div>
        )}
        {percent >= 60 && (
          <div className="absolute left-[24%] top-[14%] text-6xl">🖼️</div>
        )}
        {percent >= 80 && (
          <div className="absolute right-[18%] top-[12%] text-6xl">🏆</div>
        )}
        <div className="absolute left-1/2 top-[34%] flex -translate-x-1/2 gap-3 text-5xl">
          {Array.from({ length: stars }, (_, i) => (
            <span key={i}>⭐</span>
          ))}
        </div>
      </div>
    </div>
  )
}
