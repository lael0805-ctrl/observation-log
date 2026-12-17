export const ENTRIES_KEY = 'observation-log:entries:v1'
export const TAGS_KEY = 'observation-log:tags:v1'

// 읽을 수 없으면 예외를 던진다. 빈 목록으로 간주하면 기존 기록을 덮어쓸 수 있다.
function readList(key) {
  const raw = localStorage.getItem(key)
  if (raw === null) return []
  const value = JSON.parse(raw)
  if (!Array.isArray(value)) throw new Error('저장된 데이터 형식이 올바르지 않습니다.')
  return value
}

function writeList(key, list) {
  localStorage.setItem(key, JSON.stringify(list))
}

export const loadEntries = () => readList(ENTRIES_KEY)
export const saveEntries = (entries) => writeList(ENTRIES_KEY, entries)
export const loadTags = () => readList(TAGS_KEY)
export const saveTags = (tags) => writeList(TAGS_KEY, tags)
