import { describe, expect, it } from 'vitest'
import { makeBackup, mergeBackup, parseBackup } from './backup.js'
import { addTags } from './tags.js'

const entry = (id, text, updatedAt) => ({
  id,
  text,
  tags: [],
  createdAt: '2026-12-16T01:00:00.000Z',
  updatedAt,
})
const old = '2026-12-16T01:00:00.000Z'
const recent = '2026-12-16T02:00:00.000Z'

describe('백업', () => {
  it('내보낸 파일을 그대로 다시 읽는다', () => {
    const entries = [entry('a', '메모', old)]
    expect(parseBackup(makeBackup(entries, ['뿌듯'])))
      .toEqual({ entries, customTags: ['뿌듯'] })
  })

  it('잘못된 파일은 거부한다', () => {
    expect(() => parseBackup('abc')).toThrow()
    expect(() => parseBackup('{"entries":[]}')).toThrow()
    expect(() => parseBackup(makeBackup([{ id: 'a' }], []))).toThrow()
  })

  it('같은 기록은 최근에 수정한 쪽을 남기고 나머지는 합친다', () => {
    const merged = mergeBackup(
      { entries: [entry('a', '새 내용', recent)], customTags: ['뿌듯'] },
      { entries: [entry('a', '옛 내용', old), entry('b', '다른 기록', old)], customTags: ['뿌듯', '멍함'] },
    )
    expect(merged.entries.map((e) => e.text)).toEqual(['새 내용', '다른 기록'])
    expect(merged.customTags).toEqual(['뿌듯', '멍함'])
  })
})

describe('태그 추가', () => {
  it('공백을 정리하고 중복, 기본 태그, 빈 값은 뺀다', () => {
    expect(addTags([], ['  뿌듯 ', '뿌듯', '기쁨', '   '])).toEqual(['뿌듯'])
  })
})
