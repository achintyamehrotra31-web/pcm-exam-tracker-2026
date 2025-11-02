import useSWR from 'swr'
import { useState } from 'react'

const fetcher = (url) => fetch(url).then(r => r.json())

export default function Home() {
  const { data: exams } = useSWR('/api/exams', fetcher, { fallbackData: null })
  const [email, setEmail] = useState('')
  const [selected, setSelected] = useState('all')
  const [msg, setMsg] = useState('')

  if (!exams) return <div className="p-6">Loading...</div>

  const subscribe = async (e) => {
    e.preventDefault()
    if (!email) return setMsg('Enter email')
    const res = await fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, examId: selected })
    })
    const j = await res.json()
    setMsg(j.message)
  }

  const upcoming = exams.sort((a,b)=> new Date(a.examDate) - new Date(b.examDate))

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded-2xl shadow">
        <h1 className="text-2xl font-bold mb-2">PCM Exam Tracker 2026</h1>
        <p className="text-sm text-gray-600 mb-4">All PCM entrance exams (engineering, architecture, defence) — subscribe for email alerts.</p>

        <form onSubmit={subscribe} className="mb-6 flex gap-2">
          <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="your email" className="p-2 border rounded flex-1" />
          <select value={selected} onChange={e=>setSelected(e.target.value)} className="p-2 border rounded">
            <option value="all">All exams</option>
            {exams.map(x=> <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
          <button className="px-4 py-2 bg-blue-600 text-white rounded">Subscribe</button>
        </form>
        {msg && <div className="text-sm text-green-700 mb-4">{msg}</div>}

        <div className="grid md:grid-cols-2 gap-4">
          {upcoming.map(ex => (
            <div key={ex.id} className="p-4 border rounded">
              <div className="font-semibold">{ex.name}</div>
              <div className="text-xs text-gray-600">{ex.type} — {ex.category}</div>
              <div className="mt-2 text-sm">Application: {ex.applicationStart} to {ex.applicationEnd}</div>
              <div className="text-sm">Exam Date: {ex.examDate}</div>
              <div className="mt-2 text-xs"><a href={ex.website} target="_blank" rel="noreferrer" className="underline">Official site</a></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
