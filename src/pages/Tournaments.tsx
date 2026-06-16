import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Tournaments() {
  const navigate = useNavigate()

  useEffect(() => {
    supabase
      .from('tournaments')
      .select('id')
      .eq('external_id', '1')
      .single()
      .then(({ data }) => {
        if (data) {
          navigate(`/tournament/${data.id}`, { replace: true })
        }
      })
  }, [navigate])

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="text-center text-text-secondary text-sm py-12">
        Redirecting...
      </div>
    </div>
  )
}
