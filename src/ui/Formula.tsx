// Style the original tokens in generated algebra without changing their order,
// precedence or copyable text. Editable fields keep the student's own spelling.
export function Formula({ children }: { children: string }) {
  const parts = children.split(/(x|[+−×=]|[¹²³⁴])/).filter(Boolean)
  return (
    <span className="formula">
      {parts.map((part, i) => {
        if (part === 'x') return <var key={i}>x</var>
        if (/^[¹²³⁴]$/.test(part)) return <span key={i} className="power">{part}</span>
        if (/^[+−×=]$/.test(part) && i > 0 && !parts[i-1]!.endsWith('('))
          return <span key={i} className="operator">{part}</span>
        return part
      })}
    </span>
  )
}
