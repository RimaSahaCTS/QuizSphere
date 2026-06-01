import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getLevels, getCategoriesByLevel } from '../services/Api'
 
function Home() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const [levels, setLevels] = useState([])
  const [categoriesByLevel, setCategoriesByLevel] = useState({})
  const [loading, setLoading] = useState(true)
 
  const levelColors = [
    { color: '#4fc97e', bg: '#f0fdf4', border: '#bbf7d0', emoji: '🟢' },
    { color: '#f0a045', bg: '#fffbeb', border: '#fde68a', emoji: '🟡' },
    { color: '#e05c7a', bg: '#fff1f2', border: '#fecdd3', emoji: '🔴' },
  ]
 
  useEffect(() => {
    fetchData()
  }, [])
 
  const fetchData = async () => {
    try {
      setLoading(true)
      const levelsRes = await getLevels()
      setLevels(levelsRes.data)
 
      // fetch categories for each level
      const catMap = {}
      for (const level of levelsRes.data) {
        const catRes = await getCategoriesByLevel(level.levelId)
        catMap[level.levelId] = catRes.data
      }
      setCategoriesByLevel(catMap)
    } catch (err) {
      console.error(err)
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
    <div style={{ background: '#f0f4f8', minHeight: '100vh' }}>
 
      {/* Welcome Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1a1f36 0%, #2d3561 100%)',
        padding: '40px 32px', color: '#fff'
      }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '26px', fontWeight: '800', marginBottom: '8px' }}>
            Welcome back, {user?.username}! 👋
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '15px' }}>
            Choose a category below and start your quiz
          </p>
 
          <div style={{ display: 'flex', gap: '20px', marginTop: '28px', flexWrap: 'wrap' }}>
            {[
              { label: 'Difficulty Levels', value: levels.length, color: '#4f8ef7' },
              { label: 'Categories', value: Object.values(categoriesByLevel).flat().length, color: '#4fc97e' },
            ].map((s, i) => (
              <div key={i} style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '10px', padding: '14px 20px', minWidth: '130px'
              }}>
                <p style={{ fontSize: '24px', fontWeight: '800', color: s.color }}>{s.value}</p>
                <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
            {/* <button
              onClick={() => navigate('/history')}
              style={{
                padding: '10px 20px', background: '#1a1f36',
                color: '#fff', border: 'none', borderRadius: '8px',
                fontSize: '13px', fontWeight: '600', cursor: 'pointer'
              }}
            >
              📋 My History
            </button> */}
      {/* Levels & Categories */}
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 24px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1a1f36', marginBottom: '20px' }}>
          📚 Choose Your Level
        </h3>
 
        {levels.length === 0 ? (
          <div style={{
            background: '#fff', borderRadius: '14px',
            padding: '40px', textAlign: 'center', color: '#6b7590'
          }}>
            No levels available yet. Please check back later.
          </div>
        ) : (
          levels.map((level, index) => {
            const style = levelColors[index % levelColors.length]
            const cats = categoriesByLevel[level.levelId] || []
            return (
              <div key={level.levelId} style={{
                background: '#fff',
                border: `1.5px solid ${style.border}`,
                borderRadius: '14px', padding: '24px',
                marginBottom: '20px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                  <span style={{ fontSize: '20px' }}>{style.emoji}</span>
                  <h3 style={{ color: style.color, fontSize: '17px', fontWeight: '700' }}>
                    {level.levelName}
                  </h3>
                </div>
                <p style={{ color: '#6b7590', fontSize: '13px', marginBottom: '18px' }}>
                  {level.description}
                </p>
 
                {cats.length === 0 ? (
                  <p style={{ fontSize: '13px', color: '#94a3b8' }}>No categories yet</p>
                ) : (
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {cats.map(cat => (
                      <button
                        key={cat.categoryId}
                        onClick={() => navigate('/quizzes', {
                          state: { category: cat, level: level }
                        })}
                        style={{
                          padding: '10px 20px',
                          background: style.bg,
                          border: `1.5px solid ${style.border}`,
                          borderRadius: '8px', fontSize: '13px',
                          fontWeight: '600', color: style.color,
                          cursor: 'pointer'
                        }}
                      >
                        {cat.categoryName}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
 
export default Home

 