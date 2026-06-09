import { Link, useNavigate } from 'react-router-dom'

function Navbar() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  // compute a safe initial (username first char, fallback to email)
  const userInitial = (() => {
    if (!user) return ''
    const name = user.username || user.Username || ''
    const email = user.email || user.Email || ''
    const source = (name || email).toString().trim()
    return source ? source.charAt(0).toUpperCase() : ''
  })()

  const navBtnStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '40px',
    padding: '0 16px',
    borderRadius: '20px',
    textDecoration: 'none',
    color: '#374151',
    fontWeight: '600',
    fontSize: '14px',
    border: '1.5px solid #e2e8f0',
    background: '#fff',
    cursor: 'pointer'
  }

  const handleLogout = () => {
    localStorage.clear()
    navigate('/')
    window.location.reload()
  }

  return (
    <nav style={{
      background: 'linear-gradient(90deg, #8eace1ff, #2d6bc8ff)',
      padding: '14px 40px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 4px 18px rgba(0,0,0,0.08)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      
      {/* Logo */}
      <Link to="/" style={{ textDecoration: 'none' }}>
        <h2 style={{
          color: '#5573f7ff',
          fontSize: '28px',
          fontWeight: '800',
          letterSpacing: '0.5px'
        }}>
          Quiz<span style={{ color: '#0a2e67ff' }}>Sphere</span>
        </h2>
      </Link>

      {/* Right Section */}
      <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
        {user ? (
          <>
            {/* ✅ USER CHIP */}
            {/* Avatar */}
              <div
                onClick={() => navigate('/profile')}
                title={user.username}
                style={{
                  ...navBtnStyle,
                  gap: '8px',
                  padding: '6px'
                }}
              >
                {user.profilePicture ? (
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', overflow: 'hidden' }}>
                    <img
                      src={user.profilePicture}
                      alt="Profile"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  </div>
                ) : (
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '50%',
                    background: user.role === 'Admin' ? '#f0a045' : '#4f8ef7',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff', fontWeight: '700', fontSize: '14px'
                  }}>
                    {userInitial}
                  </div>
                )}
                {/* show full username beside avatar */}
                <span style={{ color: '#374151', fontSize: '14px', fontWeight: '600' }}>
                  {user.username || user.Username}
                </span>
              </div>
 

            {/* ✅ HOME / DASHBOARD */}
            <Link
              to={user.role === 'Admin' ? '/admin' : '/home'}
              style={{ ...navBtnStyle, textDecoration: 'none' }}
            >
              {user.role === 'Admin' ? 'Dashboard' : 'Home'}
            </Link>

            {/* ✅ LOGOUT */}
            <button
              onClick={handleLogout}
              style={{ ...navBtnStyle, color: '#dc2626', border: '1.5px solid #e2e8f0' }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            {/* LOGIN */}
            <Link to="/login">
              <button style={{
                height: '40px',
                padding: '0 18px',
                borderRadius: '20px',
                border: '1.5px solid #fff',
                color: '#fff',
                background: 'transparent',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}>
                Login
              </button>
            </Link>

            {/* REGISTER */}
            <Link to="/register">
              <button style={{
                height: '40px',
                padding: '0 18px',
                borderRadius: '20px',
                border: 'none',
                background: '#fff',
                color: '#4f8ef7',
                fontSize: '14px',
                fontWeight: '700',
                cursor: 'pointer'
              }}>
                Register
              </button>
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar
