// The classic 10 x 10 multiplication table. The row and column of the chosen number are highlighted, so the
// row reads n, 2n, 3n ... While counting along, the cells of that row light up one by one (`lit` of them).
export function MultiplicationTable({ n, lit }: { n: number; lit: number }) {
  const nums = Array.from({ length: 10 }, (_, i) => i + 1);
  return (
    <table className="mtable" aria-label={`לוח הכפל, השורה של ${n} מסומנת`}>
      <thead>
        <tr><th aria-hidden="true">×</th>{nums.map(c => <th key={c} scope="col" className={c === n ? 'sel' : ''}>{c}</th>)}</tr>
      </thead>
      <tbody>
        {nums.map(r => (
          <tr key={r}>
            <th scope="row" className={r === n ? 'sel' : ''}>{r}</th>
            {nums.map(c => {
              const cls = [r === n || c === n ? 'rel' : '', r === n && c <= lit ? (c === lit ? 'now' : 'on') : '', r === n && c === n ? 'self' : ''].filter(Boolean).join(' ');
              return <td key={c} className={cls}>{r * c}</td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
