import { useNavigate, useLocation } from 'react-router-dom'
 
function Result() {
  const navigate = useNavigate()
  const location = useLocation()
  const { result, quiz, timeTaken } = location.state || {}
 
  const score = result?.totalScore ?? 0
  const maxScore = result?.maxScore ?? 0
  const percentage = result?.percentage ?? 0
  const passed = result?.isPassed ?? false
 
  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      justifyContent: 'center', alignItems: 'center',
      background: '#f0f4f8', padding: '24px'
    }}>
      <div style={{
        background: '#fff', borderRadius: '20px',
        padding: '48px 40px', maxWidth: '500px',
        width: '100%', textAlign: 'center',
        boxShadow: '0 4px 32px rgba(0,0,0,0.08)'
      }}>
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>
          {passed ? '🎉' : '😔'}
        </div>
 
        <h2 style={{ fontSize: '24px', color: '#1a1f36', marginBottom: '8px' }}>
          {passed ? 'Congratulations!' : 'Better Luck Next Time'}
        </h2>
        <p style={{ color: '#6b7590', marginBottom: '28px', fontSize: '14px' }}>
          {quiz?.title || result?.quizTitle} completed
        </p>
 
        {/* Score Circle */}
        <div style={{
          width: '140px', height: '140px', borderRadius: '50%',
          margin: '0 auto 24px',
          background: passed ? '#f0fdf4' : '#fff1f2',
          border: `5px solid ${passed ? '#4fc97e' : '#e05c7a'}`,
          display: 'flex', flexDirection: 'column',
          justifyContent: 'center', alignItems: 'center'
        }}>
          <span style={{
            fontSize: '36px', fontWeight: '800',
            color: passed ? '#4fc97e' : '#e05c7a'
          }}>
            {percentage}%
          </span>
          <span style={{ fontSize: '13px', color: '#6b7590' }}>
            {score}/{maxScore}
          </span>
        </div>
 
        {/* Badge */}
        <div style={{
          display: 'inline-block', padding: '8px 28px',
          borderRadius: '20px',
          background: passed ? '#dcfce7' : '#fee2e2',
          color: passed ? '#15803d' : '#dc2626',
          fontWeight: '700', fontSize: '14px', marginBottom: '28px'
        }}>
          {passed ? '✅ PASSED' : '❌ FAILED'}
        </div>
 
        {/* Stats */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
          gap: '12px', marginBottom: '32px'
        }}>
          {[
            { label: 'SCORE', value: `${score}/${maxScore}` },
            { label: 'QUESTIONS', value: maxScore },
            { label: 'TIME TAKEN', value: timeTaken || '--' },
          ].map((s, i) => (
            <div key={i} style={{
              background: '#f8fafc', borderRadius: '10px', padding: '14px 8px'
            }}>
              <p style={{ fontSize: '10px', color: '#6b7590', fontWeight: '600' }}>
                {s.label}
              </p>
              <p style={{ fontSize: '18px', fontWeight: '800', color: '#1a1f36', marginTop: '4px' }}>
                {s.value}
              </p>
            </div>
          ))}
        </div>
 
        {/* Buttons */}
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => navigate('/home')} style={{
            padding: '12px 20px', borderRadius: '8px',
            background: '#4f8ef7', color: '#fff',
            border: 'none', fontSize: '14px',
            fontWeight: '600', cursor: 'pointer'
          }}>🏠 Home</button>
 
          <button onClick={() => navigate('/quizzes', {
            state: { category: { categoryId: quiz?.categoryId }, level: {} }
          })} style={{
            padding: '12px 20px', borderRadius: '8px',
            background: '#fff', color: '#4f8ef7',
            border: '1.5px solid #4f8ef7',
            fontSize: '14px', fontWeight: '600', cursor: 'pointer'
          }}>🔄 Try Another</button>
 
          <button onClick={() => navigate(`/quiz/${quiz?.quizId}`, {
            state: { quiz }
          })} style={{
            padding: '12px 20px', borderRadius: '8px',
            background: '#fff', color: '#4fc97e',
            border: '1.5px solid #4fc97e',
            fontSize: '14px', fontWeight: '600', cursor: 'pointer'
          }}>🔁 Restart</button>
 
          <button onClick={() => navigate('/history')} style={{
            padding: '12px 20px', borderRadius: '8px',
            background: '#fff', color: '#6b7590',
            border: '1.5px solid #e2e8f0',
            fontSize: '14px', fontWeight: '600', cursor: 'pointer'
          }}>📋 History</button>
          <button onClick={() => navigate('/leaderboard', {
            state: { quizId: quiz?.quizId, quizTitle: quiz?.title }
            })} style={{
            padding: '12px 20px', borderRadius: '8px',
            background: '#fff', color: '#f0a045',
            border: '1.5px solid #f0a045',
            fontSize: '14px', fontWeight: '600', cursor: 'pointer'
          }}>
            🏆 Leaderboard
          </button>
        </div>
      </div>
    </div>
  )
}
 
export default Result
 