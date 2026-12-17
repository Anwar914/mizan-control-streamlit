import { Fragment } from 'react'

/** Isolates Latin runs such as "(Closed-Loop Control)" or "e(t) = 5" so they don't reorder inside Arabic text. */
export function Bidi({ text }: { text: string }) {
  const parts = text.split(/(\(?[A-Za-z][A-Za-z0-9 ()=+\-.,/]*[A-Za-z0-9)])/)
  return (
    <>
      {parts.map((part, i) => (i % 2 ? <bdi key={i} dir="ltr">{part}</bdi> : <Fragment key={i}>{part}</Fragment>))}
    </>
  )
}
