// "오늘"은 휴대폰의 현지 시각 기준 (자정에 바뀜)
export function isSameDay(iso, now) {
  return new Date(iso).toDateString() === now.toDateString()
}

export function todayEntries(entries, now) {
  return entries
    .filter((e) => isSameDay(e.createdAt, now))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
}

export function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })
}
