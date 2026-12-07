type ChartTableRow = { label: string; cells: readonly string[]; className?: string }

type Props = {
  caption: string
  /** Column headers. The first one labels the row-header column; the rest are numbers. */
  headers: readonly string[]
  rows: readonly ChartTableRow[]
}

/** Data table behind a chart, shown in its Table tab. The caption names it for screen readers; the card title shows it. */
export function ChartTable({ caption, headers, rows }: Props) {
  return (
    <table className="data-table compact">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          {headers.map((h, i) => (
            <th key={i} scope="col" className={i === 0 ? undefined : 'num'}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label} className={row.className}>
            <th scope="row">{row.label}</th>
            {row.cells.map((cell, i) => (
              <td key={i} className="num">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
