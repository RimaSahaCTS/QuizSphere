import { Link, useNavigate } from 'react-router-dom'

function Navbar() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  const handleLogout = () => {
    localStorage.clear()
    navigate('/')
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
      <div
        onClick={() => navigate('/profile')}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer',
          padding: '6px 14px',
          height: '40px',                    // ✅ same height
          borderRadius: '20px',
          background: 'rgba(255,255,255,0.15)',
          border: '1px solid rgba(255,255,255,0.25)'
        }}
      >
        <div style={{
          width: '28px',
          height: '28px',
          borderRadius: '50%',
          background: user.role === 'Admin' ? '#f0a045' : '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: user.role === 'Admin' ? '#fff' : '#4f8ef7',
          fontWeight: '700',
          fontSize: '13px'
        }}>
          {user.username?.charAt(0).toUpperCase()}
        </div>

        <span style={{
          color: '#fff',
          fontSize: '14px',
          fontWeight: '600'
        }}>
          {user.username}
        </span>
      </div>

      {/* ✅ HOME / DASHBOARD */}
      <Link
        to={user.role === 'Admin' ? '/admin' : '/home'}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '40px',                    // ✅ same height
          padding: '0 16px',
          borderRadius: '20px',
          textDecoration: 'none',
          color: '#fff',
          fontWeight: '600',
          fontSize: '14px',
          border: '1px solid rgba(255,255,255,0.25)'
        }}
      >
        {user.role === 'Admin' ? 'Dashboard' : 'Home'}
      </Link>

      {/* ✅ LOGOUT */}
      <button
        onClick={handleLogout}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '40px',                    // ✅ same height
          padding: '0 16px',
          borderRadius: '20px',
          border: 'none',
          background: '#fff',
          color: '#dc2626',
          fontSize: '14px',
          fontWeight: '700',
          cursor: 'pointer'
        }}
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
