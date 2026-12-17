import { useEffect, useState } from 'react'
import BackupBar from './components/BackupBar.jsx'
import EntryForm from './components/EntryForm.jsx'
import TodayList from './components/TodayList.jsx'
import { mergeBackup } from './lib/backup.js'
import { todayEntries } from './lib/date.js'
import { loadEntries, loadTags, saveEntries, saveTags } from './lib/storage.js'
import { addTags } from './lib/tags.js'

function initialState() {
  try {
    return { entries: loadEntries(), customTags: loadTags(), error: '' }
  } catch {
    return {
      entries: [],
      customTags: [],
      error: '저장된 기록을 읽지 못했습니다. 기존 데이터는 지우지 않았습니다.',
    }
  }
}

export default function App() {
  const [state, setState] = useState(initialState)
  const [now, setNow] = useState(() => new Date())

  // 앱을 켜 둔 채 날짜가 바뀌어도 "오늘" 목록이 맞도록 갱신
  useEffect(() => {
    const tick = () => setNow(new Date())
    const timer = setInterval(tick, 60_000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])

  // 항상 저장소의 최신 값을 읽어 바꾼다. 성공하면 true
  function commit(change) {
    try {
      const next = change({ entries: loadEntries(), customTags: loadTags() })
      saveEntries(next.entries)
      saveTags(next.customTags)
      setState({ ...next, error: '' })
      setNow(new Date())
      return true
    } catch {
      setState((s) => ({ ...s, error: '저장하지 못했습니다. 저장 공간이나 브라우저 설정을 확인해 주세요.' }))
      return false
    }
  }

  const changeEntries = (fn) => commit((s) => ({ ...s, entries: fn(s.entries) }))

  function createEntry(text, tags) {
    const time = new Date().toISOString()
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
    return changeEntries((list) => [...list, { id, text, tags, createdAt: time, updatedAt: time }])
  }

  const updateEntry = (id, text, tags) =>
    changeEntries((list) =>
      list.map((e) => (e.id === id ? { ...e, text, tags, updatedAt: new Date().toISOString() } : e)),
    )

  const deleteEntry = (id) => changeEntries((list) => list.filter((e) => e.id !== id))

  const tagActions = {
    add: (tag) => commit((s) => ({ ...s, customTags: addTags(s.customTags, [tag]) })),
    remove: (tag) => commit((s) => ({ ...s, customTags: s.customTags.filter((t) => t !== tag) })),
  }

  return (
    <main>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <EntryForm customTags={state.customTags} tagActions={tagActions} onSave={createEntry} />
      <TodayList
        entries={todayEntries(state.entries, now)}
        customTags={state.customTags}
        tagActions={tagActions}
        onUpdate={updateEntry}
        onDelete={deleteEntry}
      />
      <BackupBar
        entries={state.entries}
        customTags={state.customTags}
        onImport={(incoming) => commit((s) => mergeBackup(s, incoming))}
      />
    </main>
  )
}
