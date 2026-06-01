import { useNavigate } from 'react-router-dom'
 
const features = [
  { emoji: '🎯', title: 'Multiple Levels', desc: 'Choose from Beginner, Intermediate and Expert levels' },
  { emoji: '📝', title: 'MCQ Format', desc: 'Answer multiple choice questions with instant feedback' },
  { emoji: '⏱️', title: 'Timed Quizzes', desc: 'Challenge yourself with time-limited quizzes' },
  { emoji: '📊', title: 'Track Progress', desc: 'View your scores and track your improvement' },
  { emoji: '🏆', title: 'Instant Results', desc: 'Get your score and pass/fail status immediately' },
  { emoji: '🛡️', title: 'Admin Panel', desc: 'Admins can manage quizzes, questions and users' },
]
 
const categories = [
  { name: 'C# Basics', level: 'Beginner', color: '#4fc97e', bg: '#f0fdf4' },
  { name: 'ASP.NET Core', level: 'Intermediate', color: '#f0a045', bg: '#fffbeb' },
  { name: 'SQL Server', level: 'Intermediate', color: '#f0a045', bg: '#fffbeb' },
  { name: 'System Design', level: 'Expert', color: '#e05c7a', bg: '#fff1f2' },
  { name: 'HTML Basics', level: 'Beginner', color: '#4fc97e', bg: '#f0fdf4' },
  { name: 'Microservices', level: 'Expert', color: '#e05c7a', bg: '#fff1f2' },
]
 
function Landing() {
  const navigate = useNavigate()
 
  return (
    <div style={{ background: '#f8fafc' }}>
 
      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #1a1f36 0%, #2d3561 100%)',
        padding: '90px 24px',
        textAlign: 'center',
        color: '#fff'
      }}>
        <div style={{
          display: 'inline-block',
          background: 'rgba(79,142,247,0.15)',
          border: '1px solid rgba(79,142,247,0.3)',
          borderRadius: '20px',
          padding: '6px 18px',
          fontSize: '13px',
          color: '#93c5fd',
          marginBottom: '24px',
          fontWeight: '600'
        }}>
          🚀 Test Your Tech Knowledge
        </div>
 
        <h1 style={{
          fontSize: '52px',
          fontWeight: '800',
          marginBottom: '20px',
          lineHeight: '1.15',
          letterSpacing: '-1px'
        }}>
          Level Up Your Skills<br />
          <span style={{ color: '#4f8ef7' }}>One Quiz at a Time</span>
        </h1>
 
        <p style={{
          fontSize: '18px',
          color: '#94a3b8',
          maxWidth: '520px',
          margin: '0 auto 40px',
          lineHeight: '1.7'
        }}>
          Take technology quizzes, track your progress, and prove your expertise across multiple domains.
        </p>
 
        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate('/register')}
            style={{
              background: '#4f8ef7', color: '#fff',
              border: 'none', padding: '15px 36px',
              borderRadius: '10px', fontSize: '16px',
              fontWeight: '700', cursor: 'pointer'
            }}
          >
            Get Started 
          </button>
          <button
            onClick={() => navigate('/login')}
            style={{
              background: 'rgba(255,255,255,0.08)',
              color: '#fff',
              border: '1.5px solid rgba(255,255,255,0.2)',
              padding: '15px 36px',
              borderRadius: '10px', fontSize: '16px',
              fontWeight: '700', cursor: 'pointer'
            }}
          >
            Login →
          </button>
        </div>
 
        {/* Stats */}
        <div style={{
          display: 'flex', gap: '48px',
          justifyContent: 'center', marginTop: '64px',
          flexWrap: 'wrap'
        }}>
          {[
            { number: '3', label: 'Difficulty Levels' },
            { number: '10+', label: 'Categories' },
            { number: '50+', label: 'Quiz Questions' },
          ].map((stat, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontWeight: '800', color: '#4f8ef7' }}>
                {stat.number}
              </div>
              <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
 
      {/* Features Section */}
      <div style={{ padding: '80px 24px', maxWidth: '960px', margin: '0 auto' }}>
        <h2 style={{
          textAlign: 'center', fontSize: '32px',
          fontWeight: '800', color: '#1a1f36',
          marginBottom: '12px'
        }}>
          Everything You Need
        </h2>
        <p style={{
          textAlign: 'center', color: '#6b7590',
          fontSize: '16px', marginBottom: '48px'
        }}>
          A complete quiz platform built for tech learners
        </p>
 
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '20px'
        }}>
          {features.map((f, i) => (
            <div key={i} style={{
              background: '#fff',
              border: '1.5px solid #e2e8f0',
              borderRadius: '14px',
              padding: '28px 24px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              transition: 'transform 0.2s',
            }}>
              <div style={{ fontSize: '32px', marginBottom: '14px' }}>{f.emoji}</div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1a1f36', marginBottom: '8px' }}>
                {f.title}
              </h3>
              <p style={{ fontSize: '13px', color: '#6b7590', lineHeight: '1.6' }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
 
      {/* Categories Section */}
      <div style={{
        background: '#fff', padding: '72px 24px',
        borderTop: '1px solid #e2e8f0',
        borderBottom: '1px solid #e2e8f0'
      }}>
        <div style={{ maxWidth: '960px', margin: '0 auto' }}>
          <h2 style={{
            textAlign: 'center', fontSize: '32px',
            fontWeight: '800', color: '#1a1f36',
            marginBottom: '12px'
          }}>
            Popular Categories
          </h2>
          <p style={{
            textAlign: 'center', color: '#6b7590',
            fontSize: '16px', marginBottom: '40px'
          }}>
            Explore quizzes across various tech domains
          </p>
 
          <div style={{
            display: 'flex', gap: '12px',
            flexWrap: 'wrap', justifyContent: 'center'
          }}>
            {categories.map((cat, i) => (
              <div key={i} style={{
                background: cat.bg,
                border: `1.5px solid ${cat.color}30`,
                borderRadius: '10px',
                padding: '14px 22px',
                textAlign: 'center',
                minWidth: '140px'
              }}>
                <p style={{ fontWeight: '700', color: '#1a1f36', fontSize: '14px' }}>
                  {cat.name}
                </p>
                <p style={{
                  fontSize: '11px', color: cat.color,
                  fontWeight: '600', marginTop: '4px'
                }}>
                  {/* {cat.level} */}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
 
      {/* CTA Section */}
      <div style={{
        background: 'linear-gradient(135deg, #1a1f36 0%, #2d3561 100%)',
        padding: '80px 24px',
        textAlign: 'center'
      }}>
        <h2 style={{
          fontSize: '36px', fontWeight: '800',
          color: '#fff', marginBottom: '16px'
        }}>
          Ready to Test Your Skills?
        </h2>
        <p style={{
          color: '#94a3b8', fontSize: '16px',
          marginBottom: '36px'
        }}>
          Join now and start your first quiz in minutes
        </p>
        <button
          onClick={() => navigate('/register')}
          style={{
            background: '#4f8ef7', color: '#fff',
            border: 'none', padding: '16px 40px',
            borderRadius: '10px', fontSize: '16px',
            fontWeight: '700', cursor: 'pointer'
          }}
        >
          Create Account 🚀
        </button>
      </div>
 
      {/* Footer */}
      <div style={{
        background: '#1a1f36', padding: '24px',
        textAlign: 'center',
        borderTop: '1px solid rgba(255,255,255,0.06)'
      }}>
        {/* <p style={{ color: '#4b5563', fontSize: '13px' }}>
          © 2026 QuizApp. Built with React + .NET Core
        </p> */}
      </div>
 
    </div>
  )
}
 
export default Landing
 