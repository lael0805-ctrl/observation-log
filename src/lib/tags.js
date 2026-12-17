export const DEFAULT_TAGS = ['기쁨', '평온', '설렘', '불안', '짜증', '슬픔', '지침', '모르겠음']
export const MAX_TAG_LENGTH = 20

export function normalizeTag(value) {
  return String(value).trim().replace(/\s+/g, ' ').slice(0, MAX_TAG_LENGTH)
}

// 기본 태그, 이미 있는 태그, 빈 값은 더하지 않는다
export function addTags(custom, incoming) {
  const result = [...custom]
  for (const raw of incoming) {
    const tag = normalizeTag(raw)
    if (tag && !DEFAULT_TAGS.includes(tag) && !result.includes(tag)) result.push(tag)
  }
  return result
}
