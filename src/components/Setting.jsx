// Fixed 100 x 75 coordinate space. Keep nodes mounted so interrupted transitions reverse in place.
const layouts = {
  1: [
    [41, 36, 55],
    [82, 45, 24],
  ],
  2: [
    [50, 37, 44],
    [14, 36, 24],
    [86, 36, 24],
  ],
  4: [
    [50, 37, 42],
    [17, 17, 25],
    [83, 57, 25],
    [83, 17, 25],
    [17, 57, 25],
  ],
}
function placement(x, y, w) {
  return {
    transform:
      'translate(' +
      ((x - 50) * 100) / 30 +
      '%,' +
      ((y - 37.5) * 100) / 30 +
      '%) scale(' +
      w / 30 +
      ')',
  }
}
export function Setting({ t, dish, guests }) {
  const [center, ...places] = layouts[guests]
  return (
    <figure className="still-life">
      <div
        className="setting"
        role="img"
        aria-label={t.settingsAlt + ' · ' + t.guests + ' ' + guests + ' · ' + dish.names[t.lang]}
      >
        {['breakfast', 'grill'].map((id) => (
          <img
            key={id}
            className="serving"
            aria-hidden="true"
            loading="lazy"
            src={'/assets/table/' + id + '.webp'}
            alt=""
            style={{ ...placement(...center), opacity: Number(id === dish.category) }}
          />
        ))}
        {[0, 1, 2, 3].map((i) => {
          const [x, y, w] = places[i] || [i === 3 ? -18 : 118, i === 2 ? 15 : 55, 22]
          const teaX = guests === 1 ? 79 : guests === 2 ? x + 5 : x + (x < 50 ? 15 : -15)
          const teaY = guests === 1 ? 18 : guests === 2 ? 14 : y + (y < 35 ? -8 : 8)
          return (
            <div key={i} style={{ opacity: Number(i < guests) }}>
              <img loading="lazy" style={placement(x, y, w)} src="/assets/table/plate.webp" alt="" />
              <img
                loading="lazy"
                style={placement(teaX, teaY, 12)}
                src="/assets/table/glass.webp"
                alt=""
              />
            </div>
          )
        })}
      </div>
      <figcaption>{t.artNote}</figcaption>
    </figure>
  )
}
