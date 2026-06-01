import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMyAttempts } from '../services/Api'
 
function AttemptHistory() {
  const [attempts, setAttempts] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
 
  useEffect(() => { loadData() }, [])
 
  const loadData = async () => {
    try {
      const res = await getMyAttempts()
      console.log('Raw data:', res.data)
      const submitted = res.data.filter(a =>
        a.status === 'submitted' && a.result !== null
      )
      setAttempts(submitted)
    } catch (err) {
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }
 
  if (loading) return (
    <div style={{ textAlign: 'center', padding: '80px', color: '#6b7590' }}>
      Loading...
    </div>
  )
 
  return (
    <div style={{ padding: '32px 24px', maxWidth: '800px', margin: '0 auto' }}>
      <button onClick={() => navigate('/profile')} style={{
        background: 'none', border: 'none', color: '#4f8ef7',
        fontSize: '14px', cursor: 'pointer',
        marginBottom: '20px', fontWeight: '600'
      }}>← Back to Profile</button>
 
      <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#1a1f36', marginBottom: '8px' }}>
        📋 My Quiz History
      </h2>
      <p style={{ color: '#6b7590', fontSize: '14px', marginBottom: '24px' }}>
        {attempts.length} completed quiz{attempts.length !== 1 ? 'zes' : ''}
      </p>
 
      {attempts.length === 0 ? (
        <div style={{
          background: '#fff', borderRadius: '14px',
          padding: '48px', textAlign: 'center', color: '#6b7590'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
          <p style={{ fontSize: '16px', fontWeight: '600' }}>No completed quizzes yet</p>
          <button onClick={() => navigate('/home')} style={{
            marginTop: '20px', padding: '12px 28px',
            background: '#4f8ef7', color: '#fff',
            border: 'none', borderRadius: '8px',
            fontSize: '14px', fontWeight: '600', cursor: 'pointer'
          }}>Take a Quiz</button>
        </div>
      ) : (
        attempts.map(a => {
          const score = a.result?.totalScore ?? 0
          const maxScore = a.result?.maxScore ?? 0
          const percentage = a.result?.percentage ?? 0
          const passed = a.result?.isPassed ?? false
 
          return (
            <div key={a.attemptId} style={{
              background: '#fff',
              border: `1.5px solid ${passed ? '#bbf7d0' : '#fecdd3'}`,
              borderRadius: '14px', padding: '24px',
              marginBottom: '14px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
            }}>
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{
                    fontSize: '16px', fontWeight: '700',
                    color: '#1a1f36', marginBottom: '6px'
                  }}>
                    {a.quizTitle || 'Quiz'}
                  </h3>
                  <p style={{ fontSize: '13px', color: '#6b7590', marginBottom: '12px' }}>
                    📅 {new Date(a.startedAt).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'long', year: 'numeric'
                    })}
                  </p>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    {[
                      { label: 'SCORE', value: `${score}/${maxScore}` },
                      { label: 'PERCENTAGE', value: `${percentage}%` },
                    ].map((s, i) => (
                      <div key={i} style={{
                        background: '#f8fafc', borderRadius: '8px',
                        padding: '8px 16px', textAlign: 'center'
                      }}>
                        <p style={{ fontSize: '10px', color: '#6b7590', fontWeight: '600' }}>
                          {s.label}
                        </p>
                        <p style={{
                          fontSize: '16px', fontWeight: '800',
                          color: i === 1 ? (passed ? '#4fc97e' : '#e05c7a') : '#1a1f36'
                        }}>
                          {s.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
 
                <div style={{
                  width: '70px', height: '70px', borderRadius: '50%',
                  background: passed ? '#f0fdf4' : '#fff1f2',
                  border: `3px solid ${passed ? '#4fc97e' : '#e05c7a'}`,
                  display: 'flex', flexDirection: 'column',
                  justifyContent: 'center', alignItems: 'center',
                  flexShrink: 0, marginLeft: '16px'
                }}>
                  <span style={{ fontSize: '20px' }}>
                    {passed ? '✅' : '❌'}
                  </span>
                  <span style={{
                    fontSize: '10px', fontWeight: '700',
                    color: passed ? '#4fc97e' : '#e05c7a'
                  }}>
                    {passed ? 'PASS' : 'FAIL'}
                  </span>
                </div>
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}
 
export default AttemptHistory
 