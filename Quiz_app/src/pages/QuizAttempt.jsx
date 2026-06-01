import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { getQuestionsByQuiz, startAttempt, submitAnswer, submitQuiz } from '../services/Api'

function QuizAttempt() {
  const navigate = useNavigate()
  const location = useLocation()
  const { quiz } = location.state || {}

  const [questions, setQuestions] = useState([])
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState({})
  const [attemptId, setAttemptId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [saving, setSaving] = useState(false)
  const [startTime] = useState(new Date())
  const [shuffledQuestions, setShuffledQuestions] = useState([])
  const [timeLeft, setTimeLeft] = useState(null)
  const [timerActive, setTimerActive] = useState(false)
  const [totalTime, setTotalTime] = useState(0)

  /* ✅ FIXED TIMER INIT */
  useEffect(() => {
    if (quiz?.timeLimitMinutes && !loading) {
      const total = quiz.timeLimitMinutes * 60
      setTotalTime(total)       // ✅ FIX
      setTimeLeft(total)
      setTimerActive(true)
    }
  }, [loading])

  /* ✅ FIXED TIMER LOGIC */
  useEffect(() => {
    if (!timerActive || timeLeft === null) return

    if (timeLeft === 0) {
      autoSubmit() // ✅ FIX
      return
    }

    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000)
    return () => clearTimeout(timer)
  }, [timeLeft, timerActive])

  const isWarning = timeLeft < totalTime * 0.2

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  useEffect(() => {
    if (quiz?.quizId) initQuiz()
  }, [quiz])

  const initQuiz = async () => {
    try {
      setLoading(true)
      const attemptRes = await startAttempt({ quizId: quiz.quizId })
      setAttemptId(attemptRes.data.attemptId)

      const qRes = await getQuestionsByQuiz(quiz.quizId)

      const shuffled = [...qRes.data].sort(() => Math.random() - 0.5)

      const withShuffledOptions = shuffled.map(q => ({
        ...q,
        options: [...q.options].sort(() => Math.random() - 0.5)
      }))

      setQuestions(withShuffledOptions)
    } catch (err) {
      console.error('Init error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSelect = (optionId) => {
    const currentQuestionId = questions[current].questionId
    setSelected({ ...selected, [currentQuestionId]: optionId })
  }

  const saveCurrentAnswer = async () => {
    if (!attemptId) return

    const currentQuestionId = questions[current].questionId
    const selectedOptionId = selected[currentQuestionId]

    if (selectedOptionId === undefined) return

    try {
      setSaving(true)
      await submitAnswer(attemptId, {
        questionId: currentQuestionId,
        selectedOptionId
      })
    } catch (err) {
      console.error("Save answer error:", err)
    } finally {
      setSaving(false)
    }
  }

  const handleNext = async () => {
    const currentQuestionId = questions[current].questionId
    if (!selected[currentQuestionId]) {
      alert('Please select an answer before proceeding.')
      return
    }
    await saveCurrentAnswer()
    setCurrent(current + 1)
  }

  const handlePrev = async () => {
    const currentQuestionId = questions[current].questionId
    if (!selected[currentQuestionId]) {
      alert('Please select an answer before proceeding.')
      return
    }
    await saveCurrentAnswer()
    setCurrent(current - 1)
  }

  /* ✅ FIXED AUTO SUBMIT */
  const autoSubmit = async () => {
    if (submitting) return // ✅ FIX

    setTimerActive(false) // ✅ FIX
    setSubmitting(true)

    try {
      const currentQuestionId = questions[current]?.questionId
      const optionId = selected[currentQuestionId] // ✅ FIX

      if (optionId && attemptId) {
        try {
          await submitAnswer(attemptId, {
            questionId: currentQuestionId,
            selectedOptionId: optionId
          })
        } catch (e) {
          console.error('Auto save error:', e)
        }
      }

      const endTime = new Date()
      const diffSecs = Math.floor((endTime - startTime) / 1000)
      const mins = Math.floor(diffSecs / 60)
      const secs = diffSecs % 60
      const timeTaken = `${mins}m ${secs}s`

      const res = await submitQuiz(attemptId)

      navigate('/result', {
        state: { result: res.data, quiz, timeTaken }
      })

    } catch (err) {
      console.error('Auto submit error:', err)
    } finally {
      setSubmitting(false)
    }
  }

  /* ✅ FIXED MANUAL SUBMIT */
  const handleSubmit = async () => {
    if (submitting) return // ✅ FIX

    const currentQuestionId = questions[current].questionId

    if (timeLeft > 0 && !selected[currentQuestionId]) { // ✅ FIX
      alert('Please select an answer before submitting.')
      return
    }

    setTimerActive(false) // ✅ FIX
    setSubmitting(true)

    try {
      await saveCurrentAnswer()

      const endTime = new Date()
      const diffSecs = Math.floor((endTime - startTime) / 1000)
      const mins = Math.floor(diffSecs / 60)
      const secs = diffSecs % 60
      const timeTaken = `${mins}m ${secs}s`

      const res = await submitQuiz(attemptId)

      navigate('/result', {
        state: {
          result: res.data,
          quiz,
          timeTaken
        }
      })
    } catch (err) {
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '80px', color: '#6b7590' }}>
      Loading quiz...
    </div>
  )

  if (questions.length === 0) return (
    <div style={{ textAlign: 'center', padding: '80px', color: '#6b7590' }}>
      No questions found for this quiz.
    </div>
  )

  const q = questions[current]
  const currentQuestionId = q.questionId



  return (
    <div style={{ padding: '32px 24px', maxWidth: '700px', margin: '0 auto' }}>
      {/* Header */}
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
  <h2 style={{ fontSize: '18px', color: '#1a1f36', fontWeight: '700' }}>
    {quiz?.title}
  </h2>

  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
    <span style={{
      background: '#eff6ff', color: '#4f8ef7',
      padding: '6px 14px', borderRadius: '20px',
      fontSize: '13px', fontWeight: '600'
    }}>
      {current + 1} / {questions.length}
    </span>

    {/* ✅ Timer moved here */}
    {timeLeft !== null && (
      <div style={{
        background: isWarning ? '#fee2e2' : '#eff6ff',
        color: isWarning ? '#dc2626' : '#4f8ef7',
        padding: '6px 14px',
        borderRadius: '20px',
        fontSize: '14px',
        fontWeight: '800',
        border: `1.5px solid ${isWarning ? '#fca5a5' : '#bfdbfe'}`,
        display: 'flex', alignItems: 'center', gap: '6px'

      }}>
        ⏱ {formatTime(timeLeft)}
      </div>
    )}
  </div>
</div>

{/* ✅ Progress Bar (UNCHANGED) */}
<div style={{
  background: '#e2e8f0', borderRadius: '8px',
  height: '6px', marginBottom: '32px'
}}>
  <div style={{
    background: '#4f8ef7', height: '6px',
    borderRadius: '8px',
    width: `${((current + 1) / questions.length) * 100}%`,
    transition: 'width 0.3s'
  }} />
</div>

{/* ✅ Question (UNCHANGED) */}
<div style={{
  background: '#fff', borderRadius: '14px',
  padding: '28px', marginBottom: '20px',
  boxShadow: '0 2px 12px rgba(0,0,0,0.06)'
}}>
  <p style={{
    fontSize: '16px', fontWeight: '600',
    color: '#1a1f36', marginBottom: '24px'
  }}>
    Q{current + 1}. {q.questionText}
  </p>

  {q.options?.map((opt, i) => (
    <div
      key={opt.optionId}
      onClick={() => handleSelect(opt.optionId)}
      style={{
        padding: '14px 18px', marginBottom: '10px',
        borderRadius: '10px', cursor: 'pointer',
        border: selected[currentQuestionId] === opt.optionId
          ? '2px solid #4f8ef7'
          : '1.5px solid #e2e8f0',
        background: selected[currentQuestionId] === opt.optionId
          ? '#eff6ff' : '#fff',
        color: selected[currentQuestionId] === opt.optionId
          ? '#4f8ef7' : '#374151',
        fontWeight: selected[currentQuestionId] === opt.optionId
          ? '600' : '400',
        fontSize: '14px',
        transition: 'all 0.15s'
      }}
    >
      {String.fromCharCode(65 + i)}. {opt.optionText}
    </div>
  ))}
</div>

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <button
          onClick={handlePrev}
          disabled={current === 0 || saving}
          style={{
            padding: '11px 24px', borderRadius: '8px',
            border: '1.5px solid #e2e8f0',
            background: current === 0 ? '#f9fafb' : '#fff',
            color: current === 0 ? '#9ca3af' : '#374151',
            fontSize: '14px', fontWeight: '600', cursor: 'pointer'
          }}
        >
          ← Previous
        </button>

        {current < questions.length - 1 ? (
          <button
            onClick={handleNext}
            disabled={saving}
            style={{
              padding: '11px 24px', borderRadius: '8px',
              background: '#4f8ef7', color: '#fff',
              border: 'none', fontSize: '14px',
              fontWeight: '600', cursor: 'pointer'
            }}
          >
            {saving ? 'Saving...' : 'Next →'}
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submitting || saving}
            style={{
              padding: '11px 24px', borderRadius: '8px',
              background: '#4fc97e', color: '#fff',
              border: 'none', fontSize: '14px',
              fontWeight: '600', cursor: 'pointer'
            }}
          >
            {submitting ? 'Submitting...' : 'Submit Quiz ✓'}
          </button>
        )}
      </div>
    </div>
  )
}

export default QuizAttempt