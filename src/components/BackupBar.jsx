import { useRef, useState } from 'react'
import { makeBackup, parseBackup } from '../lib/backup.js'

export default function BackupBar({ entries, customTags, onImport }) {
  const fileRef = useRef(null)
  const [message, setMessage] = useState('')

  async function exportFile() {
    setMessage('')
    const now = new Date()
    const day = now.toLocaleDateString('sv-SE') // YYYY-MM-DD (현지 날짜)
    const file = new File([makeBackup(entries, customTags, now)], `observation-log-${day}.json`, {
      type: 'application/json',
    })

    // iPhone 홈 화면 앱에서는 공유 시트가 파일 저장에 더 안정적
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] })
        return
      } catch (error) {
        if (error.name === 'AbortError') return
      }
    }
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = file.name
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function importFile(e) {
    const file = e.target.files[0]
    e.target.value = '' // 같은 파일을 다시 고를 수 있게
    if (!file) return
    try {
      const ok = onImport(parseBackup(await file.text()))
      setMessage(ok ? '가져왔습니다.' : '')
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <footer>
      <button type="button" className="link" onClick={exportFile}>내보내기</button>
      <button type="button" className="link" onClick={() => fileRef.current.click()}>가져오기</button>
      <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={importFile} />
      {message && <p role="status">{message}</p>}
    </footer>
  )
}
