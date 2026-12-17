import { useState } from 'react'
import { formatTime } from '../lib/date.js'
import TagPicker from './TagPicker.jsx'

export default function EntryItem({ entry, customTags, tagActions, onUpdate, onDelete }) {
  const [draft, setDraft] = useState(null) // null이면 보기 상태

  if (draft) {
    return (
      <li>
        <time dateTime={entry.createdAt}>{formatTime(entry.createdAt)}</time>
        <textarea
          rows={3}
          autoFocus
          value={draft.text}
          aria-label="기록 수정"
          onFocus={(e) => e.target.setSelectionRange(e.target.value.length, e.target.value.length)}
          onChange={(e) => setDraft({ ...draft, text: e.target.value })}
        />
        <TagPicker
          selected={draft.tags}
          onChange={(tags) => setDraft((d) => ({ ...d, tags }))}
          customTags={customTags}
          tagActions={tagActions}
        />
        <div className="actions">
          <button type="button" className="link" onClick={() => setDraft(null)}>취소</button>
          <button
            type="button"
            className="link"
            disabled={!draft.text.trim()}
            onClick={() => {
              if (onUpdate(entry.id, draft.text.trim(), draft.tags)) setDraft(null)
            }}
          >
            저장
          </button>
        </div>
      </li>
    )
  }

  return (
    <li>
      <time dateTime={entry.createdAt}>{formatTime(entry.createdAt)}</time>
      <p>{entry.text}</p>
      {entry.tags.length > 0 && <small>{entry.tags.join(' · ')}</small>}
      <div className="actions">
        <button type="button" className="link" onClick={() => setDraft({ text: entry.text, tags: entry.tags })}>
          수정
        </button>
        <button
          type="button"
          className="link"
          onClick={() => window.confirm('이 기록을 삭제할까요?') && onDelete(entry.id)}
        >
          삭제
        </button>
      </div>
    </li>
  )
}
