interface Column<Row> {
  header: string;
  cell: (row: Row) => string;
  /** Right-align numbers (default true for all but the first column). */
  numeric?: boolean;
}

interface YearTableProps<Row> {
  caption: string;
  rows: Row[];
  columns: Column<Row>[];
  rowKey: (row: Row) => string | number;
  highlight?: (row: Row) => boolean;
  /** Open the table by default. */
  defaultOpen?: boolean;
}

/** Collapsible, horizontally scrollable year-by-year table. */
export function YearTable<Row>({ caption, rows, columns, rowKey, highlight, defaultOpen }: YearTableProps<Row>) {
  if (rows.length === 0) return null;
  return (
    <details className="group rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden" open={defaultOpen}>
      <summary className="cursor-pointer select-none px-5 py-3.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100 bg-zinc-50 dark:bg-zinc-900/60 flex items-center justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-purple-500">
        {caption}
        <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 group-open:hidden">{rows.length} rows · show</span>
        <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 hidden group-open:inline">hide</span>
      </summary>
      <div className="max-h-[28rem] overflow-auto">
        <table className="w-full text-sm tabular-nums">
          <caption className="sr-only">{caption}</caption>
          <thead className="sticky top-0 bg-white dark:bg-zinc-950 text-[11px] font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
            <tr>
              {columns.map((c, i) => (
                <th key={c.header} scope="col" className={`px-4 py-2.5 font-medium whitespace-nowrap ${(c.numeric ?? i > 0) ? "text-right" : "text-left"}`}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                className={`border-t border-zinc-100 dark:border-zinc-800/70 ${highlight?.(row) ? "bg-purple-50/60 dark:bg-purple-500/10 font-semibold" : ""}`}
              >
                {columns.map((c, i) =>
                  i === 0 ? (
                    <th key={c.header} scope="row" className="px-4 py-2 text-left font-medium text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                      {c.cell(row)}
                    </th>
                  ) : (
                    <td key={c.header} className={`px-4 py-2 whitespace-nowrap text-zinc-700 dark:text-zinc-300 ${(c.numeric ?? true) ? "text-right" : "text-left"}`}>
                      {c.cell(row)}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
