import { addTags } from './tags.js'

const APP_ID = 'observation-log'
const INVALID = '이 앱에서 내보낸 JSON 파일이 아니거나 내용이 손상되었습니다.'

export function makeBackup(entries, customTags, now = new Date()) {
  return JSON.stringify(
    { app: APP_ID, version: 1, exportedAt: now.toISOString(), customTags, entries },
    null,
    2,
  )
}

const isDate = (v) => typeof v === 'string' && !Number.isNaN(Date.parse(v))
const isStringList = (v) => Array.isArray(v) && v.every((t) => typeof t === 'string')

function isEntry(e) {
  return (
    e !== null &&
    typeof e === 'object' &&
    typeof e.id === 'string' &&
    typeof e.text === 'string' &&
    isStringList(e.tags) &&
    isDate(e.createdAt) &&
    isDate(e.updatedAt)
  )
}

// 파일 전체를 먼저 검사하고, 하나라도 잘못되면 아무것도 가져오지 않는다
export function parseBackup(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error(INVALID)
  }
  if (
    data?.app !== APP_ID ||
    data.version !== 1 ||
    !Array.isArray(data.entries) ||
    !data.entries.every(isEntry) ||
    !isStringList(data.customTags)
  ) {
    throw new Error(INVALID)
  }
  return { entries: data.entries, customTags: data.customTags }
}

// 덮어쓰지 않고 병합. 같은 id면 더 최근에 수정한 쪽을 남긴다
export function mergeBackup(current, incoming) {
  const byId = new Map(current.entries.map((e) => [e.id, e]))
  for (const e of incoming.entries) {
    const old = byId.get(e.id)
    if (!old || Date.parse(e.updatedAt) > Date.parse(old.updatedAt)) byId.set(e.id, e)
  }
  return {
    entries: [...byId.values()],
    customTags: addTags(current.customTags, incoming.customTags),
  }
}
