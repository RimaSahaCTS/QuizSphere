import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import { login } from "../services/Api"

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  // ✅ Redirect if already logged in (safe parsing)
  useEffect(() => {
    const storedUser = localStorage.getItem("user")

    if (storedUser) {
      try {
        const user = JSON.parse(storedUser)
        const role = user?.role?.toLowerCase()

        if (role) {
          navigate(role === "admin" ? "/admin" : "/home", { replace: true })
        }
      } catch (err) {
        console.error("Invalid user in localStorage")
        localStorage.removeItem("user")
      }
    }
  }, [navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await login({
        email: email.trim(),
        password: password.trim()
      })

      // ✅ IMPORTANT: Store token also
        // ✅ IMPORTANT: Store token also (handle PascalCase or camelCase responses)
        const payload = res.data || {}
        const token = payload.token || payload.Token || payload.accessToken || payload.AccessToken
        const username = payload.username || payload.Username
        const role = (payload.role || payload.Role || '').toLowerCase()

        localStorage.setItem(
          'user',
          JSON.stringify({ username, role, token })
        )

      navigate(role === 'admin' ? '/admin' : '/home', { replace: true })

    } catch (err) {
      setError(
        err.response?.data?.message || "Invalid email or password"
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Login 🚀</h2>
      
       <p
          style={{
            color: '#6b7590',
            marginBottom: '28px',
            fontSize: '14px'
          }}
        >
          Login to start taking quizzes
        </p>

      {error && <p style={styles.error}>{error}</p>}

      <form onSubmit={handleSubmit} autoComplete="off">
        <input
          type="email"
          placeholder="Email"
          value={email}
          autoComplete="off"
          onChange={(e) => setEmail(e.target.value)}
          required
          style={styles.input}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          autoComplete="new-password"
          onChange={(e) => setPassword(e.target.value)}
          required
          style={styles.input}
        />

        <button type="submit" style={styles.button} disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      {/* ✅ Register Link */}
      <p style={styles.registerText}>
        Don't have an account?{" "}
        <Link to="/register" style={styles.registerLink}>
          Register
        </Link>
      </p>
    </div>
  )
}

export default Login

/* ===== Styles ===== */

const styles = {
  container: {
    maxWidth: "400px",
    margin: "70px auto",
    padding: "32px",
    background: "#ffffff",
    borderRadius: "12px",
    boxShadow: "0 12px 30px rgba(0,0,0,0.1)"
  },
  title: {
    marginBottom: '8px', color: '#1a1f36'
  },
  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "14px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    fontSize: "14px"
  },
  button: {
    width: "100%",
    padding: "12px",
    background: "#4f8ef7",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    opacity: "1"
  },
  error: {
    color: "#dc2626",
    marginBottom: "12px",
    textAlign: "center"
  },
  registerText: {
    textAlign: "center",
    marginTop: "20px",
    fontSize: "14px",
    color: "#6b7590"
  },
  registerLink: {
    color: "#4f8ef7",
    fontWeight: "600",
    textDecoration: "none"
  }
}