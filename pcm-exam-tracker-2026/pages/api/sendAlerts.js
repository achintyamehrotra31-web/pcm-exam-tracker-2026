import { supabase } from '../../lib/supabase'
import nodemailer from 'nodemailer'
import exams from '../../data/exams.json'

const SMTP_HOST = process.env.SMTP_HOST
const SMTP_PORT = process.env.SMTP_PORT || 587
const SMTP_USER = process.env.SMTP_USER
const SMTP_PASS = process.env.SMTP_PASS
const FROM_EMAIL = process.env.FROM_EMAIL || SMTP_USER

export default async function handler(req,res){
  // security: allow only GET and secret header
  const secret = process.env.ALERTS_SECRET
  const provided = req.headers['x-alerts-secret'] || req.query.secret
  if (secret && provided !== secret) return res.status(401).json({ message: 'Unauthorized' })

  // 1) load subscribers
  const { data: subs, error } = await supabase.from('subscribers').select('id,email,exam_id,created_at')
  if (error) return res.status(500).json({ message: 'DB read error' })

  // 2) for each subscriber, find relevant exams (exam_id == 'all' -> all)
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465, // true for 465, false for other ports
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS
    }
  })

  const now = new Date()
  const reminders = []

  for (const s of subs) {
    const interested = s.exam_id === 'all' ? exams : exams.filter(e => e.id === s.exam_id)
    for (const e of interested) {
      // check: applicationStart tomorrow? or 7 days before exam? We'll check two kinds of reminders
      const appStart = new Date(e.applicationStart)
      const appEnd = new Date(e.applicationEnd)
      const examDate = new Date(e.examDate)

      const daysUntilAppStart = Math.ceil((appStart - now) / (1000*60*60*24))
      const daysUntilAppEnd = Math.ceil((appEnd - now) / (1000*60*60*24))
      const daysUntilExam = Math.ceil((examDate - now) / (1000*60*60*24))

      let subject = null
      let body = null

      if (daysUntilAppStart === 1) {
        subject = `${e.name}: Application opens tomorrow`
        body = `Application for ${e.name} opens on ${e.applicationStart}. Apply here: ${e.website}`
      } else if (daysUntilAppEnd === 3) {
        subject = `${e.name}: Application closes in 3 days`
        body = `Application for ${e.name} closes on ${e.applicationEnd}. Last chance to apply: ${e.website}`
      } else if (daysUntilExam === 7) {
        subject = `${e.name}: Exam in 7 days`
        body = `Reminder: ${e.name} is scheduled on ${e.examDate}. Check details: ${e.website}`
      }

      if (subject) {
        reminders.push({ to: s.email, subject, body })
      }
    }
  }

  // send emails in sequence (simple)
  for (const r of reminders) {
    try {
      await transporter.sendMail({ from: FROM_EMAIL, to: r.to, subject: r.subject, text: r.body })
    } catch (err) {
      console.error('email error', err)
    }
  }

  return res.status(200).json({ sent: reminders.length })
}
