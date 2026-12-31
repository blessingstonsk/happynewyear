import { memo } from 'react'

const GAP = 10

// Every day of 2027, one row per month.
const DAYS = []
for (let month = 0; month < 12; month++) {
  const count = new Date(2027, month + 1, 0).getDate()
  for (let day = 0; day < count; day++) {
    // 1 January 2027 is a Friday, so weeks (Monday first) begin 4 days in.
    DAYS.push({ month, day, week: Math.floor((DAYS.length + 4) / 7) })
  }
}

const LIT = {
  days: () => true,
  months: (d) => d.month % 2 === 0,
  weeks: (d) => d.week % 2 === 0,
  one: (d) => d.month === 0 && d.day === 0,
}

export default memo(function YearDots({ view, shown }) {
  return (
    <svg
      viewBox={`0 0 ${31 * GAP} ${12 * GAP * 1.35}`}
      className="w-full overflow-visible"
      role="img"
      aria-label="The 365 days of 2027, drawn as gold dots with one row for each month"
    >
      {DAYS.map((d, i) => (
        <circle
          key={i}
          className="day"
          data-lit={shown && LIT[view](d)}
          cx={d.day * GAP + GAP / 2}
          cy={(d.month * GAP + GAP / 2) * 1.35}
          r={view === 'one' && i === 0 ? 4.6 : 2.3}
          style={{ transitionDelay: `${d.day * 14 + d.month * 22}ms` }}
        />
      ))}
    </svg>
  )
})
