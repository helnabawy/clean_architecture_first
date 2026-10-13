/** A figure such as "2,000+": the plus is set in the body face, because display serifs draw it as a hairline. */
export function FactValue({ value }: { value: string }) {
  if (!value.endsWith('+')) return <>{value}</>
  return (
    <>
      {value.slice(0, -1)}
      <span className="plus">+</span>
    </>
  )
}
