import { useState } from 'react'
import { DEFAULT_TAGS, MAX_TAG_LENGTH, normalizeTag } from '../lib/tags.js'

export default function TagPicker({ selected, onChange, customTags, tagActions }) {
  const [adding, setAdding] = useState(false)
  const [managing, setManaging] = useState(false)
  const [draft, setDraft] = useState('')

  // 삭제한 태그가 붙어 있는 기록을 수정할 때도 그 태그가 보이도록 selected를 합친다
  const tags = [...new Set([...DEFAULT_TAGS, ...customTags, ...selected])]

  const toggle = (tag) =>
    onChange(selected.includes(tag) ? selected.filter((t) => t !== tag) : [...selected, tag])

  function remove(tag) {
    if (!window.confirm(`'${tag}' 태그를 목록에서 지울까요? 이미 저장한 기록에는 남습니다.`)) return
    if (tagActions.remove(tag)) onChange(selected.filter((t) => t !== tag))
  }

  function add() {
    const tag = normalizeTag(draft)
    if (!tag || !tagActions.add(tag)) return
    if (!selected.includes(tag)) onChange([...selected, tag])
    setDraft('')
    setAdding(false)
  }

  return (
    <div className="tags">
      {tags.map((tag) =>
        managing && customTags.includes(tag) ? (
          <button type="button" key={tag} className="chip removing" onClick={() => remove(tag)}>
            {tag} ×
          </button>
        ) : (
          <button
            type="button"
            key={tag}
            className="chip"
            aria-pressed={selected.includes(tag)}
            onClick={() => toggle(tag)}
          >
            {tag}
          </button>
        ),
      )}

      {adding ? (
        <span className="tag-add">
          <input
            autoFocus
            value={draft}
            maxLength={MAX_TAG_LENGTH}
            placeholder="새 태그"
            aria-label="새 태그 이름"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return
              e.preventDefault() // 막지 않으면 바깥 form이 제출되어 기록이 저장된다
              if (!e.nativeEvent.isComposing) add() // 한글 조합 중의 Enter는 무시
            }}
          />
          <button type="button" className="link" onClick={add}>추가</button>
          <button type="button" className="link" onClick={() => { setAdding(false); setDraft('') }}>
            닫기
          </button>
        </span>
      ) : (
        <button type="button" className="link" onClick={() => setAdding(true)}>+ 태그</button>
      )}

      {(customTags.length > 0 || managing) && (
        <button type="button" className="link" onClick={() => setManaging(!managing)}>
          {managing ? '완료' : '태그 정리'}
        </button>
      )}
    </div>
  )
}
