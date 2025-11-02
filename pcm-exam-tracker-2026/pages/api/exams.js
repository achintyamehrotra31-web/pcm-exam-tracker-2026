import exams from '../../data/exams.json'
export default function handler(req,res){
  res.status(200).json(exams)
}
