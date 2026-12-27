import { CHIP_WIDTHS, pictures } from '../app/script'

// A line of the page: its words and [word] pictures set between them (script.js).
// The words always stay, so the pictures are hidden from screen readers and the sentence reads as written.
export default function Rebus({ text }) {
  return text.split(/(\[[^\]]+\])/).filter(Boolean).map((part, index) => {
    if (!part.startsWith('[')) return part
    const { chip } = pictures[part.slice(1, -1)]
    return (
      <span key={index} className="picture" aria-hidden="true">
        <img src={`${import.meta.env.BASE_URL}assets/cast/${chip}.webp`} width={CHIP_WIDTHS[chip]} height="384" alt="" />
      </span>
    )
  })
}
