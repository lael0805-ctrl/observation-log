import EntryItem from './EntryItem.jsx'

export default function TodayList({ entries, ...rest }) {
  return (
    <section>
      <h2>오늘 기록</h2>
      <ul>
        {entries.map((entry) => (
          <EntryItem key={entry.id} entry={entry} {...rest} />
        ))}
      </ul>
    </section>
  )
}
