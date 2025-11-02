import { supabase } from '../../lib/supabase'

export default async function handler(req,res){
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' })
  const { email, examId } = req.body
  if (!email) return res.status(400).json({ message: 'Email required' })

  // create table if not exists: subscribers(id uuid, email text, exam_id text, created_at timestamptz)
  const { data, error } = await supabase
    .from('subscribers')
    .insert([{ email, exam_id: examId }])

  if (error) {
    console.error(error)
    return res.status(500).json({ message: 'DB error' })
  }
  return res.status(200).json({ message: 'Subscribed! You will get email alerts.' })
}
