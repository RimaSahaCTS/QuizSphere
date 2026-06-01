import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { getQuizzesByCategory } from '../services/Api'
 
function QuizList() {
  const navigate = useNavigate()
  const location = useLocation()
  const { category, level } = location.state || {}
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
 
  useEffect(() => {
    if (category?.categoryId) {
      fetchQuizzes()
    }
  }, [category])
 
  const fetchQuizzes = async () => {
    try {
      const res = await getQuizzesByCategory(category.categoryId)
      setQuizzes(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }
 
  if (loading) return (
    <div style={{ textAlign: 'center', padding: '80px', color: '#6b7590' }}>
      Loading quizzes...
    </div>
  )
 
  return (
    <div style={{ padding: '32px 24px', maxWidth: '800px', margin: '0 auto' }}>
      <button onClick={() => navigate('/home')} style={{
        background: 'none', border: 'none',
        color: '#4f8ef7', fontSize: '14px',
        marginBottom: '20px', cursor: 'pointer'
      }}>
        ← Back to Home
      </button>
 
      <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#1a1f36', marginBottom: '4px' }}>
        {category?.categoryName}
      </h2>
      <p style={{ color: '#6b7590', marginBottom: '28px', fontSize: '14px' }}>
        Level: {level?.levelName}
      </p>
 
      {quizzes.length === 0 ? (
        <div style={{
          background: '#fff', borderRadius: '12px',
          padding: '40px', textAlign: 'center', color: '#6b7590'
        }}>
          No quizzes available in this category yet.
        </div>
      ) : (
        quizzes.map(quiz => (
          <div key={quiz.quizId} style={{
            background: '#fff', border: '1.5px solid #e2e8f0',
            borderRadius: '12px', padding: '20px 24px',
            marginBottom: '14px',
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
          }}>
            <div>
              <h3 style={{ fontSize: '16px', color: '#1a1f36', marginBottom: '6px' }}>
                {quiz.title}
              </h3>
              <p style={{ fontSize: '13px', color: '#6b7590' }}>
                ⏱ {quiz.timeLimitMinutes} mins &nbsp;|&nbsp;
                ⭐ {quiz.totalMarks} Marks &nbsp;|&nbsp;
                ✅ Pass: {quiz.passingMarks}
              </p>
            </div>
            <button
              onClick={() => navigate(`/quiz/${quiz.quizId}`, { state: { quiz } })}
              style={{
                background: '#4f8ef7', color: '#fff',
                border: 'none', padding: '10px 22px',
                borderRadius: '8px', fontSize: '13px',
                fontWeight: '600', cursor: 'pointer'
              }}
            >
              Start Quiz
            </button>
          </div>
        ))
      )}
    </div>
  )
}
 
export default QuizList
 