import { useEffect, useRef, useState } from 'react'
import TagPicker from './TagPicker.jsx'

export default function EntryForm({ customTags, tagActions, onSave }) {
  const [text, setText] = useState('')
  const [tags, setTags] = useState([])
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current.focus()
  }, [])

  function submit(e) {
    e.preventDefault()
    if (!text.trim() || !onSave(text.trim(), tags)) return
    setText('')
    setTags([])
    inputRef.current.focus()
  }

  return (
    <form onSubmit={submit}>
      <textarea
        ref={inputRef}
        rows={4}
        value={text}
        placeholder="지금 무엇을 보고, 하고, 느끼나요?"
        aria-label="관찰 기록"
        onChange={(e) => setText(e.target.value)}
      />
      <TagPicker selected={tags} onChange={setTags} customTags={customTags} tagActions={tagActions} />
      <button type="submit" className="primary" disabled={!text.trim()}>저장</button>
    </form>
  )
}
