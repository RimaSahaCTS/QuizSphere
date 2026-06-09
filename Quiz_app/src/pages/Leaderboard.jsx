import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { getLeaderboard, getGlobalLeaderboard } from '../services/Api'

function Leaderboard() {
  const navigate = useNavigate()
  const location = useLocation()
  const { quizId, quizTitle } = location.state || {}

  const [data, setData] = useState([])
  const [globalData, setGlobalData] = useState([])
  const [activeTab, setActiveTab] = useState('quiz')
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      if (quizId) {
        const res = await getLeaderboard(quizId)

        // ✅ FIX: remove duplicates (keep best score per user)
        const bestMap = {}
        res.data.forEach(entry => {
          const existing = bestMap[entry.username]

          if (!existing || entry.totalScore > existing.totalScore) {
            bestMap[entry.username] = entry
          }
        })

        const uniqueData = Object.values(bestMap)
          .sort((a, b) => b.totalScore - a.totalScore) // rank by score
          .slice(0, 10)

        setData(uniqueData)
      }

      const globalRes = await getGlobalLeaderboard()
      setGlobalData(globalRes.data)

    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const medalColor = (index) => {
    if (index === 0) return '#FFD700'
    if (index === 1) return '#C0C0C0'
    if (index === 2) return '#CD7F32'
    return '#6b7590'
  }

  const medalEmoji = (index) => {
    if (index === 0) return '🥇'
    if (index === 1) return '🥈'
    if (index === 2) return '🥉'
    return `#${index + 1}`
  }

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '80px' }}>Loading...</div>
  )

  const currentUser = JSON.parse(localStorage.getItem('user') || 'null')

  return (
    <div style={{ padding: '32px 24px', maxWidth: '800px', margin: '0 auto' }}>

      <button onClick={() => navigate(-1)} style={{
        background: 'none', border: 'none', color: '#4f8ef7',
        fontSize: '14px', cursor: 'pointer',
        marginBottom: '20px', fontWeight: '600'
      }}>← Back</button>

      <h2 style={{
        fontSize: '24px', fontWeight: '800',
        color: '#1a1f36', marginBottom: '8px'
      }}>
        🏆 Leaderboard
      </h2>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        {quizId && (
          <button onClick={() => setActiveTab('quiz')} style={{
            padding: '8px 20px', borderRadius: '8px', border: 'none',
            background: activeTab === 'quiz' ? '#4f8ef7' : '#fff',
            color: activeTab === 'quiz' ? '#fff' : '#374151',
            fontWeight: '600', fontSize: '13px', cursor: 'pointer'
          }}>
            📝 {quizTitle || 'This Quiz'}
          </button>
        )}

        {/* { <button onClick={() => setActiveTab('global')} style={{
          padding: '8px 20px', borderRadius: '8px', border: 'none',
          background: activeTab === 'global' ? '#4f8ef7' : '#fff',
          color: activeTab === 'global' ? '#fff' : '#374151',
          fontWeight: '600', fontSize: '13px', cursor: 'pointer'
        }}>
          🌍 Global
        </button>
        }    */}
      </div>

      {/* Quiz Leaderboard */}
      {activeTab === 'quiz' && (
        <div>
          <p style={{ color: '#6b7590', fontSize: '13px', marginBottom: '16px' }}>
            Top 10 scores for {quizTitle}
          </p>

          {data.map((entry, idx) => (
            <div key={idx} style={{
              background: entry.username === currentUser?.username
                ? '#eff6ff' : '#fff',
              border: `1.5px solid ${entry.username === currentUser?.username
                ? '#bfdbfe' : '#e2e8f0'}`,
              borderRadius: '12px', padding: '16px 20px',
              marginBottom: '10px',
              display: 'flex', alignItems: 'center', gap: '16px'
            }}>
              {/* Rank */}
              <div style={{
                width: '40px', height: '40px',
                borderRadius: '50%',
                background: idx < 3 ? `${medalColor(idx)}20` : '#f8fafc',
                display: 'flex', alignItems: 'center',
                justifyContent: 'center',
                fontSize: idx < 3 ? '20px' : '14px',
                fontWeight: '800', color: medalColor(idx)
              }}>
                {medalEmoji(idx)}
              </div>

              {/* User */}
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: '700', fontSize: '15px' }}>
                  {entry.username}
                  {entry.username === currentUser?.username && (
                    <span style={{
                      marginLeft: '8px',
                      fontSize: '11px',
                      background: '#4f8ef7',
                      color: '#fff',
                      padding: '2px 8px',
                      borderRadius: '10px'
                    }}>You</span>
                  )}
                </p>

                <p style={{ fontSize: '12px', color: '#6b7590' }}>
                  Score: {entry.totalScore}/{entry.maxScore}
                </p>
              </div>

              {/* ✅ REMOVED PERCENTAGE */}
            </div>
          ))}
        </div>
      )}

      {/* Global leaderboard remains same (optional to clean later) */}
    </div>
  )
}

export default Leaderboard
