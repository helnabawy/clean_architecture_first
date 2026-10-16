'use client'

import { useSyncExternalStore } from 'react'

type Props = { name: string; words: { morning: string; afternoon: string; evening: string } }

const noop = () => () => {}

/** The time of day is the visitor's, so it is read in the browser; the server renders a neutral morning. */
export function Greeting({ name, words }: Props) {
  const hour = useSyncExternalStore(noop, () => new Date().getHours(), () => 9)
  const word = hour < 12 ? words.morning : hour < 18 ? words.afternoon : words.evening

  return (
    <h1 className="studio-hello__title">
      {word}
      {name && (
        <>
          , <strong>{name}</strong>
        </>
      )}
    </h1>
  )
}
