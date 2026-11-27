// One full frame of the reel (see useReel in film.js): the wash that covers the cut into it, then
// the shot, whose .shot-film carries the ground and moves when the next shot advances the strip.
export default function Shot({ id, type, enter, hold, labelledBy, className = '', children }) {
  return (
    <>
      <div className={`shot-wash wash-${enter}`} aria-hidden="true"><i /></div>
      <section
        id={id}
        className={`shot shot-${type}${className ? ` ${className}` : ''}`}
        data-enter={enter}
        data-hold={hold}
        aria-labelledby={labelledBy}
        tabIndex={-1}
      >
        <div className="shot-film">{children}</div>
      </section>
    </>
  )
}
