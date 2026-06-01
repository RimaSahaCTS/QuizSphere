import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Landing from './pages/Landing'
import Home from './pages/Home'
import QuizList from './pages/QuizList'
import QuizAttempt from './pages/QuizAttempt'
import Result from './pages/Result'
import AdminDashboard from './pages/AdminDashboard'
import Navbar from './components/Navbar'
import Profile from './pages/Profile'
import AttemptHistory from './pages/AttemptHistory'
import Leaderboard from './pages/Leaderboard'

// ✅ Get logged-in user
const getUser = () =>
  JSON.parse(localStorage.getItem('user') || 'null')

/* ✅ User Protected Route */
function UserRoute({ children }) {
  const user = getUser()
  const role = user?.role?.toLowerCase()

  if (!user) return <Navigate to="/login" />
  if (role === 'admin') return <Navigate to="/admin" />

  return children
}

/* ✅ Admin Protected Route */
function AdminRoute({ children }) {
  const user = getUser()
  const role = user?.role?.toLowerCase()

  if (!user) return <Navigate to="/login" />
  if (role !== 'admin') return <Navigate to="/home" />

  return children
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>

        {/* ✅ Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/leaderboard" element={<Leaderboard />} />

        {/* ✅ User Routes */}
        <Route
          path="/home"
          element={
            <UserRoute>
              <Home />
            </UserRoute>
          }
        />

        <Route
          path="/quizzes"
          element={
            <UserRoute>
              <QuizList />
            </UserRoute>
          }
        />

        <Route
          path="/quiz/:id"
          element={
            <UserRoute>
              <QuizAttempt />
            </UserRoute>
          }
        />

        <Route
          path="/result"
          element={
            <UserRoute>
              <Result />
            </UserRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <UserRoute>
              <Profile />
            </UserRoute>
          }
        />

        {/* ✅ ✅ FIXED: History should be protected */}
        <Route
          path="/history"
          element={
            <UserRoute>
              <AttemptHistory />
            </UserRoute>
          }
        />

        {/* ✅ Admin Route */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        {/* ✅ Fallback */}
        <Route path="*" element={<Navigate to="/" />} />

      </Routes>
    </BrowserRouter>
  )
}

export default App
