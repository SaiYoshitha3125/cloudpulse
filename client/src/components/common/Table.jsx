export default function Table({ columns, data, onRowClick, emptyMessage = 'No records found.' }) {
  if (!data || data.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-[#6B6B6B]">{emptyMessage}</div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[#E8E2D6] text-[11px] font-semibold uppercase tracking-wider text-[#6B6B6B]">
            {columns.map((col) => (
              <th key={col.key} className={`py-3.5 px-5 ${col.className || ''}`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E8E2D6]/70 text-sm">
          {data.map((row, idx) => (
            <tr
              key={row._id || row.id || idx}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`${
                onRowClick
                  ? 'cursor-pointer hover:bg-[#FAF7F2] transition-colors'
                  : 'hover:bg-[#FAF7F2]/60 transition-colors'
              }`}
            >
              {columns.map((col) => (
                <td key={col.key} className={`py-3.5 px-5 text-[#141414] ${col.cellClassName || ''}`}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
