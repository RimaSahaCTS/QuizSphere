import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getLevels, createLevel, updateLevel, deleteLevel,
  getCategories, createCategory, updateCategory, deleteCategory,
  getQuizzes, createQuiz, updateQuiz, deleteQuiz,
  getAllQuestions, createQuestion, deleteQuestion,
  getAllUsers,getUserAttempts, toggleUserStatus
} from '../services/Api'
import {
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer
} from 'recharts'
 
const TABS = ['Dashboard', 'Levels', 'Categories', 'Quizzes', 'Questions','Users']
const COLORS = ['#4f8ef7', '#4fc97e', '#f0a045', '#e05c7a']
 
 
function AdminDashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')
 
  // // Redirect if not admin
  // useEffect(() => {
  //   if (!user || user.role !== 'Admin') {
  //     navigate('/login')
  //   }
  // }, [])
 
  const [activeTab, setActiveTab] = useState('Levels')
  const [levels, setLevels] = useState([])
  const [categories, setCategories] = useState([])
  const [quizzes, setQuizzes] = useState([])
  const [questions, setQuestions] = useState([])
  const [users, setUsers] = useState([])
  const [userAttempts, setUserAttempts] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)  
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ text: '', type: '' })
  const[userSearch, setUserSearch] = useState('')
 
  // Forms
  const [levelForm, setLevelForm] = useState({ levelName: '', description: '', sortOrder: 0 })
  const [catForm, setCatForm] = useState({ categoryName: '', description: '', levelId: '' })
  const [quizForm, setQuizForm] = useState({ title: '', description: '', categoryId: '', timeLimitMinutes: 10, totalMarks: 0, passingMarks: 0 })
  const [qForm, setQForm] = useState({
    quizId: '', questionText: '', marks: 1, sortOrder: 0,
    options: [
      { optionText: '', isCorrect: false },
      { optionText: '', isCorrect: false },
      { optionText: '', isCorrect: false },
      { optionText: '', isCorrect: false }
    ]
  })
 
  const [editingLevel, setEditingLevel] = useState(null)
  const [editingCat, setEditingCat] = useState(null)
  const [editingQuiz, setEditingQuiz] = useState(null)
  const [showLevelForm, setShowLevelForm] = useState(false)
  const [showCatForm, setShowCatForm] = useState(false)
  const [showQuizForm, setShowQuizForm] = useState(false)
  const [showQForm, setShowQForm] = useState(false)
  const [editingQuestion, setEditingQuestion] = useState(null)
 
  useEffect(() => { fetchAll() }, [])
 
  const fetchAll = async () => {
    await fetchLevels()
    await fetchCategories()
    await fetchQuizzes()
    await fetchQuestions()
    await fetchUsers()
    
  }
 
  const fetchLevels = async () => {
    try {
      const res = await getLevels()
      setLevels(res.data)
    } catch (err) { console.error('Fetch levels error:', err) }
  }
 
  const fetchCategories = async () => {
    try {
      const res = await getCategories()
      setCategories(res.data)
    } catch (err) { console.error('Fetch categories error:', err) }
  }
 
  const fetchQuizzes = async () => {
    try {
      const res = await getQuizzes()
      setQuizzes(res.data)
    } catch (err) { console.error('Fetch quizzes error:', err) }
  }
 
  const fetchQuestions = async () => {
    try {
      const res = await getAllQuestions()
      setQuestions(res.data)
    } catch (err) { console.error('Fetch questions error:', err) }
  }
  const fetchUsers = async () => {
  try {
    const res = await getAllUsers()
    setUsers(res.data)
  } catch (err) { console.error(err) }
}
 
  const showMsg = (text, type = 'success') => {
    setMessage({ text, type })
    setTimeout(() => setMessage({ text: '', type: '' }), 3000)
  }
 
  const getLevelName = (id) => levels.find(l => l.levelId === Number(id))?.levelName || ''
  const getCatName = (id) => categories.find(c => c.categoryId === Number(id))?.categoryName || ''
 
  const inputStyle = {
    width: '100%', padding: '10px 12px',
    border: '1.5px solid #e2e8f0', borderRadius: '8px',
    fontSize: '13px', outline: 'none', marginTop: '4px',
    background: '#fff'
  }
  const labelStyle = { fontSize: '12px', fontWeight: '600', color: '#374151' }
  const formBox = {
    background: '#f8fafc', border: '1.5px solid #e2e8f0',
    borderRadius: '12px', padding: '24px', marginBottom: '24px'
  }
 
  // ── LEVEL HANDLERS ──
  const handleLevelSubmit = async () => {
    if (!levelForm.levelName.trim()) {
      showMsg('Level name is required', 'error')
      return
    }
    setLoading(true)
    try {
      if (editingLevel) {
        await updateLevel(editingLevel.levelId, levelForm)
        showMsg('✅ Level updated successfully!')
      } else {
        await createLevel(levelForm)
        showMsg('✅ Level created successfully!')
      }
      setLevelForm({ levelName: '', description: '', sortOrder: 0 })
      setEditingLevel(null)
      setShowLevelForm(false)
      await fetchLevels()
    } catch (err) {
      showMsg('❌ Error saving level: ' + (err.response?.data || err.message), 'error')
    } finally { setLoading(false) }
  }
 
  const handleDeleteLevel = async (id) => {
    if (!window.confirm('Delete this level and all its categories/quizzes/questions?')) return
    setLoading(true)
    try {
      await deleteLevel(id)
      showMsg('✅ Level deleted successfully!')
      await fetchLevels()
      await fetchCategories()
      await fetchQuizzes()
      await fetchQuestions()
    } catch (err) {
      showMsg('❌ Error deleting level: ' + (err.response?.data || err.message), 'error')
    } finally { setLoading(false) }
  }
 
  const handleEditLevel = (level) => {
    setEditingLevel(level)
    setLevelForm({
      levelName: level.levelName,
      description: level.description || '',
      sortOrder: level.sortOrder || 0
    })
    setShowLevelForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
 
  // ── CATEGORY HANDLERS ──
  const handleCatSubmit = async () => {
    if (!catForm.categoryName.trim() || !catForm.levelId) {
      showMsg('Category name and level are required', 'error')
      return
    }
    setLoading(true)
    try {
      if (editingCat) {
        await updateCategory(editingCat.categoryId, {
          categoryName: catForm.categoryName,
          description: catForm.description,
          levelId: Number(catForm.levelId)
        })
        showMsg('✅ Category updated successfully!')
      } else {
        await createCategory({
          categoryName: catForm.categoryName,
          description: catForm.description,
          levelId: Number(catForm.levelId)
        })
        showMsg('✅ Category created successfully!')
      }
      setCatForm({ categoryName: '', description: '', levelId: '' })
      setEditingCat(null)
      setShowCatForm(false)
      await fetchCategories()
    } catch (err) {
      showMsg('❌ Error saving category: ' + (err.response?.data || err.message), 'error')
    } finally { setLoading(false) }
  }
 
  const handleDeleteCat = async (id) => {
    if (!window.confirm('Delete this category and all its quizzes/questions?')) return
    setLoading(true)
    try {
      await deleteCategory(id)
      showMsg('✅ Category deleted successfully!')
      await fetchCategories()
      await fetchQuizzes()
      await fetchQuestions()
    } catch (err) {
      showMsg('❌ Error deleting category: ' + (err.response?.data || err.message), 'error')
    } finally { setLoading(false) }
  }
 
  const handleEditCat = (cat) => {
    setEditingCat(cat)
    setCatForm({
      categoryName: cat.categoryName,
      description: cat.description || '',
      levelId: cat.levelId
    })
    setShowCatForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
 
  // ── QUIZ HANDLERS ──
  const handleQuizSubmit = async () => {
    if (!quizForm.title.trim() || !quizForm.categoryId) {
      showMsg('Quiz title and category are required', 'error')
      return
    }
    setLoading(true)
    try {
      if (editingQuiz) {
        await updateQuiz(editingQuiz.quizId, {
          title: quizForm.title,
          description: quizForm.description,
          categoryId: Number(quizForm.categoryId),
          timeLimitMinutes: Number(quizForm.timeLimitMinutes),
          totalMarks: Number(quizForm.totalMarks),
          passingMarks: Number(quizForm.passingMarks)
        })
        showMsg('✅ Quiz updated successfully!')
      } else {
        await createQuiz({
          title: quizForm.title,
          description: quizForm.description,
          categoryId: Number(quizForm.categoryId),
          timeLimitMinutes: Number(quizForm.timeLimitMinutes),
          totalMarks: Number(quizForm.totalMarks),
          passingMarks: Number(quizForm.passingMarks)
        })
        showMsg('✅ Quiz created successfully!')
      }
      setQuizForm({ title: '', description: '', categoryId: '', timeLimitMinutes: 10, totalMarks: 0, passingMarks: 0 })
      setEditingQuiz(null)
      setShowQuizForm(false)
      await fetchQuizzes()
    } catch (err) {
      showMsg('❌ Error saving quiz: ' + (err.response?.data || err.message), 'error')
    } finally { setLoading(false) }
  }
 
  const handleDeleteQuiz = async (id) => {
    if (!window.confirm('Delete this quiz and all its questions?')) return
    setLoading(true)
    try {
      await deleteQuiz(id)
      showMsg('✅ Quiz deleted successfully!')
      await fetchQuizzes()
      await fetchQuestions()
    } catch (err) {
      showMsg('❌ Error deleting quiz: ' + (err.response?.data || err.message), 'error')
    } finally { setLoading(false) }
  }
 
  const handleEditQuiz = (quiz) => {
    setEditingQuiz(quiz)
    setQuizForm({
      title: quiz.title,
      description: quiz.description || '',
      categoryId: quiz.categoryId,
      timeLimitMinutes: quiz.timeLimitMinutes,
      totalMarks: quiz.totalMarks,
      passingMarks: quiz.passingMarks
    })
    setShowQuizForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const viewUserAttempts = async (user) => {
  setSelectedUser(user)
  setUserAttempts([]) // Clear previous attempts
  try {
    const res = await getUserAttempts(user.userId)
    setUserAttempts(res.data)
  } catch (err) { console.error(err) }
}
 
const handleToggleStatus = async (userId) => {
  try {
    const res = await toggleUserStatus(userId)
    console.log('Status toggled:', res.data)
    showMsg('✅ User status updated!')
    await fetchUsers()
  } catch (err) {
    console.error('Error toggling status:', err.response?.data || err.message)
    showMsg('❌ Error toggling status: ' + (err.response?.data || err.message), 'error')
  }
}
 
  // ── QUESTION HANDLERS ──
  const handleQuestionSubmit = async () => {
    if (!qForm.questionText.trim() || !qForm.quizId) {
      showMsg('Question text and quiz are required', 'error')
      return
    }
    if (qForm.options.some(o => !o.optionText.trim())) {
      showMsg('All 4 options must be filled', 'error')
      return
    }
    if (!qForm.options.some(o => o.isCorrect)) {
      showMsg('Please select the correct answer', 'error')
      return
    }
    setLoading(true)
    try {
      await createQuestion({
        quizId: Number(qForm.quizId),
        questionText: qForm.questionText,
        marks: Number(qForm.marks),
        sortOrder: Number(qForm.sortOrder),
        options: qForm.options
      })
      showMsg('✅ Question created successfully!')
      setQForm({
        quizId: '', questionText: '', marks: 1,
        options: [
          { optionText: '', isCorrect: false },
          { optionText: '', isCorrect: false }]
         
      })
      setShowQForm(false)
      await fetchQuestions()
    } catch (err) {
      showMsg('❌ Error saving question: ' + (err.response?.data || err.message), 'error')
    } finally { setLoading(false) }
  }
  const handleEditQuestion = (question) => {
    setEditingQuestion(question)
    setQForm({
      quizId: question.quizId,
      questionText: question.questionText,
      sortOrder: question.sortOrder,
      options: question.options
    })
    setShowQForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const handleDeleteQuestion = async (id) => {
    if (!window.confirm('Delete this question?')) return
    setLoading(true)
    try {
      await deleteQuestion(id)
      showMsg('✅ Question deleted successfully!')
      await fetchQuestions()
    } catch (err) {
      showMsg('❌ Error deleting question: ' + (err.response?.data || err.message), 'error')
    } finally { setLoading(false) }
  }
 
  const setCorrectOption = (index) => {
    const opts = qForm.options.map((o, i) => ({ ...o, isCorrect: i === index }))
    setQForm({ ...qForm, options: opts })
  }
  const btnStyle = (color = '#4f8ef7') => ({
    background: color, color: '#fff', border: 'none',
    padding: '10px 20px', borderRadius: '8px',
    fontSize: '13px', fontWeight: '600', cursor: 'pointer'
  })
  const pieData = [
  { name: 'Levels', value: levels.length },
  { name: 'Categories', value: categories.length },
  { name: 'Quizzes', value: quizzes.length },
  { name: 'Questions', value: questions.length },
]
 
const barData = categories.map(cat => ({
  name: cat.categoryName.length > 10
    ? cat.categoryName.substring(0, 10) + '...'
    : cat.categoryName,
  quizzes: quizzes.filter(q => q.categoryId === cat.categoryId).length
}))
 
const statCards = [
  { label: 'Levels', value: levels.length, color: '#4f8ef7', bg: '#eff6ff', emoji: '📊' },
  { label: 'Categories', value: categories.length, color: '#4fc97e', bg: '#f0fdf4', emoji: '🗂️' },
  { label: 'Quizzes', value: quizzes.length, color: '#f0a045', bg: '#fffbeb', emoji: '📝' },
  { label: 'Questions', value: questions.length, color: '#e05c7a', bg: '#fff1f2', emoji: '❓' },
]
 
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f0f4f8' }}>
 
      {/* Sidebar */}
      <div style={{
        width: '220px', background: '#1a1f36',
        padding: '28px 0', flexShrink: 0, minHeight: '100vh'
      }}>
        <div style={{ padding: '0 20px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <p style={{ color: '#4f8ef7', fontSize: '13px', fontWeight: '700' }}>🛡️ ADMIN PANEL</p>
          <p style={{ color: '#6b7590', fontSize: '12px', marginTop: '4px' }}>
            👤 {user?.username}
          </p>
        </div>
        {TABS.map(tab => (
          <div key={tab} onClick={() => setActiveTab(tab)} style={{
            padding: '13px 20px', cursor: 'pointer',
            background: activeTab === tab ? 'rgba(79,142,247,0.15)' : 'none',
            borderLeft: activeTab === tab ? '3px solid #4f8ef7' : '3px solid transparent',
            color: activeTab === tab ? '#4f8ef7' : '#94a3b8',
            fontSize: '14px', fontWeight: activeTab === tab ? '600' : '400'
          }}>
            {tab === 'Dashboard' && '🏠 '}
            {tab === 'Levels' && '📊 '}
            {tab === 'Categories' && '🗂️ '}
            {tab === 'Quizzes' && '📝 '}
            {tab === 'Questions' && '❓ '}
            {tab === 'Users' && '👥 '}
            {tab}
          </div>
        ))}
      </div>
 
      {/* Main */}
      <div style={{ flex: 1, padding: '32px 28px', overflowY: 'auto' }}>
 
        {/* Message */}
        {message.text && (
          <div style={{
            background: message.type === 'error' ? '#fee2e2' : '#dcfce7',
            border: `1px solid ${message.type === 'error' ? '#fca5a5' : '#86efac'}`,
            borderRadius: '8px', padding: '10px 16px',
            fontSize: '13px',
            color: message.type === 'error' ? '#dc2626' : '#15803d',
            marginBottom: '20px'
          }}>
            {message.text}
          </div>
        )}
          {activeTab === 'Dashboard' && (
  <div>
    <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#1a1f36', marginBottom: '6px' }}>
      🏠 Dashboard Overview
    </h2>
    <p style={{ color: '#6b7590', fontSize: '13px', marginBottom: '28px' }}>
      Welcome back, {user?.username}!
    </p>
 
    {/* Stat Cards */}
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
      gap: '16px', marginBottom: '32px'
    }}>
      {statCards.map((s, i) => (
        <div key={i} style={{
          background: '#fff',
          border: `1.5px solid ${s.color}30`,
          borderRadius: '14px', padding: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px', marginBottom: '8px' }}>{s.emoji}</div>
          <div style={{
            fontSize: '32px', fontWeight: '800',
            color: s.color, marginBottom: '4px'
          }}>
            {s.value}
          </div>
          <div style={{ fontSize: '13px', color: '#6b7590', fontWeight: '600' }}>
            {s.label}
          </div>
        </div>
      ))}
    </div>
 
    {/* Charts Row */}
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
 
      {/* Pie Chart */}
      <div style={{
        background: '#fff', borderRadius: '14px',
        padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
      }}>
        <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#1a1f36', marginBottom: '20px' }}>
          📊 Content Distribution
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%" cy="50%"
              outerRadius={80}
              dataKey="value"
              label={({ name, value }) => `${name}: ${value}`}
            >
              {pieData.map((entry, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
 
      {/* Bar Chart */}
      <div style={{
        background: '#fff', borderRadius: '14px',
        padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
      }}>
        <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#1a1f36', marginBottom: '20px' }}>
          📝 Quizzes per Category
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" fontSize={11} />
            <YAxis fontSize={11} />
            <Tooltip />
            <Bar dataKey="quizzes" fill="#4f8ef7" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  </div>
)}
        {/* ── LEVELS ── */}
        {activeTab === 'Levels' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#1a1f36' }}>📊 Levels</h2>
                <p style={{ color: '#6b7590', fontSize: '13px' }}>Manage difficulty levels</p>
              </div>
              <button onClick={() => {
                setShowLevelForm(!showLevelForm)
                setEditingLevel(null)
                setLevelForm({ levelName: '', description: '', sortOrder: 0 })
              }} style={btnStyle()}>+ Add Level</button>
            </div>
 
            {showLevelForm && (
              <div style={formBox}>
                <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#1a1f36', marginBottom: '16px' }}>
                  {editingLevel ? '✏️ Edit Level' : '➕ Add New Level'}
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px', marginBottom: '16px' }}>
                  <div>
                    <label style={labelStyle}>Level Name *</label>
                    <input style={inputStyle} placeholder="e.g. Beginner"
                      value={levelForm.levelName}
                      onChange={e => setLevelForm({ ...levelForm, levelName: e.target.value })} />
                  </div>
                  <div>
                    <label style={labelStyle}>Description</label>
                    <input style={inputStyle} placeholder="e.g. For beginners"
                      value={levelForm.description}
                      onChange={e => setLevelForm({ ...levelForm, description: e.target.value })} />
                  </div>
                  <div>
                    <label style={labelStyle}>Sort Order</label>
                    <input style={inputStyle} type="number"
                      value={levelForm.sortOrder}
                      onChange={e => setLevelForm({ ...levelForm, sortOrder: Number(e.target.value) })} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={handleLevelSubmit} disabled={loading}
                    style={btnStyle()}>
                    {loading ? 'Saving...' : editingLevel ? 'Update Level' : 'Save Level'}
                  </button>
                  <button onClick={() => { setShowLevelForm(false); setEditingLevel(null) }}
                    style={{ ...btnStyle('#6b7590') }}>Cancel</button>
                </div>
              </div>
            )}
 
            {levels.length === 0 ? (
              <p style={{ color: '#6b7590', textAlign: 'center', padding: '40px' }}>No levels found</p>
            ) : (
              levels.map(level => (
                <div key={level.levelId} style={{
                  background: '#fff', border: '1.5px solid #e2e8f0',
                  borderRadius: '10px', padding: '16px 20px',
                  marginBottom: '10px', display: 'flex',
                  justifyContent: 'space-between', alignItems: 'center'
                }}>
                  <div>
                    <p style={{ fontWeight: '700', color: '#1a1f36' }}>{level.levelName}</p>
                    <p style={{ fontSize: '12px', color: '#6b7590' }}>{level.description}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => handleEditLevel(level)}
                      style={{ padding: '7px 14px', borderRadius: '6px', background: '#eff6ff', color: '#4f8ef7', border: 'none', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>
                      Edit
                    </button>
                    <button onClick={() => handleDeleteLevel(level.levelId)} disabled={loading}
                      style={{ padding: '7px 14px', borderRadius: '6px', background: '#fee2e2', color: '#dc2626', border: 'none', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
 
        {/* ── CATEGORIES ── */}
        {activeTab === 'Categories' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#1a1f36' }}>🗂️ Categories</h2>
                <p style={{ color: '#6b7590', fontSize: '13px' }}>Manage quiz categories</p>
              </div>
              <button onClick={() => {
                setShowCatForm(!showCatForm)
                setEditingCat(null)
                setCatForm({ categoryName: '', description: '', levelId: '' })
              }} style={btnStyle()}>+ Add Category</button>
            </div>
 
            {showCatForm && (
              <div style={formBox}>
                <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#1a1f36', marginBottom: '16px' }}>
                  {editingCat ? '✏️ Edit Category' : '➕ Add New Category'}
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px', marginBottom: '16px' }}>
                  <div>
                    <label style={labelStyle}>Category Name *</label>
                    <input style={inputStyle} placeholder="e.g. C# Basics"
                      value={catForm.categoryName}
                      onChange={e => setCatForm({ ...catForm, categoryName: e.target.value })} />
                  </div>
                  <div>
                    <label style={labelStyle}>Description</label>
                    <input style={inputStyle} placeholder="Description"
                      value={catForm.description}
                      onChange={e => setCatForm({ ...catForm, description: e.target.value })} />
                  </div>
                  <div>
                    <label style={labelStyle}>Level *</label>
                    <select style={inputStyle} value={catForm.levelId}
                      onChange={e => setCatForm({ ...catForm, levelId: e.target.value })}>
                      <option value="">Select Level</option>
                      {levels.map(l => (
                        <option key={l.levelId} value={l.levelId}>{l.levelName}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={handleCatSubmit} disabled={loading} style={btnStyle()}>
                    {loading ? 'Saving...' : editingCat ? 'Update Category' : 'Save Category'}
                  </button>
                  <button onClick={() => { setShowCatForm(false); setEditingCat(null) }}
                    style={btnStyle('#6b7590')}>Cancel</button>
                </div>
              </div>
            )}
 
            {categories.length === 0 ? (
              <p style={{ color: '#6b7590', textAlign: 'center', padding: '40px' }}>No categories found</p>
            ) : (
              categories.map(cat => (
                <div key={cat.categoryId} style={{
                  background: '#fff', border: '1.5px solid #e2e8f0',
                  borderRadius: '10px', padding: '16px 20px',
                  marginBottom: '10px', display: 'flex',
                  justifyContent: 'space-between', alignItems: 'center'
                }}>
                  <div>
                    <p style={{ fontWeight: '700', color: '#1a1f36' }}>{cat.categoryName}</p>
                    <p style={{ fontSize: '12px', color: '#6b7590' }}>
                      Level: {getLevelName(cat.levelId)}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => handleEditCat(cat)}
                      style={{ padding: '7px 14px', borderRadius: '6px', background: '#eff6ff', color: '#4f8ef7', border: 'none', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>
                      Edit
                    </button>
                    <button onClick={() => handleDeleteCat(cat.categoryId)} disabled={loading}
                      style={{ padding: '7px 14px', borderRadius: '6px', background: '#fee2e2', color: '#dc2626', border: 'none', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
        {/* ── QUIZZES ── */}
        {activeTab === 'Quizzes' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#1a1f36' }}>📝 Quizzes</h2>
                <p style={{ color: '#6b7590', fontSize: '13px' }}>Manage quizzes</p>
              </div>
              <button onClick={() => {
                setShowQuizForm(!showQuizForm)
                setEditingQuiz(null)
                setQuizForm({ title: '', description: '', categoryId: '', timeLimitMinutes: 10, totalMarks: 0, passingMarks: 0 })
              }} style={btnStyle()}>+ Add Quiz</button>
            </div>
 
            {showQuizForm && (
              <div style={formBox}>
                <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#1a1f36', marginBottom: '16px' }}>
                  {editingQuiz ? '✏️ Edit Quiz' : '➕ Add New Quiz'}
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                  <div>
                    <label style={labelStyle}>Quiz Title *</label>
                    <input style={inputStyle} placeholder="e.g. C# Basics Quiz"
                      value={quizForm.title}
                      onChange={e => setQuizForm({ ...quizForm, title: e.target.value })} />
                  </div>
                  <div>
                    <label style={labelStyle}>Category *</label>
                    <select style={inputStyle} value={quizForm.categoryId}
                      onChange={e => setQuizForm({ ...quizForm, categoryId: e.target.value })}>
                      <option value="">Select Category</option>
                      {categories.map(c => (
                        <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Time Limit (mins)</label>
                    <input style={inputStyle} type="number"
                      value={quizForm.timeLimitMinutes}
                      onChange={e => setQuizForm({ ...quizForm, timeLimitMinutes: e.target.value })} />
                  </div>
                  <div>
                    <label style={labelStyle}>Total Marks</label>
                    <input style={inputStyle} type="number"
                      value={quizForm.totalMarks}
                      onChange={e => setQuizForm({ ...quizForm, totalMarks: e.target.value })} />
                  </div>
                  <div>
                    <label style={labelStyle}>Passing Marks</label>
                    <input style={inputStyle} type="number"
                      value={quizForm.passingMarks}
                      onChange={e => setQuizForm({ ...quizForm, passingMarks: e.target.value })} />
                  </div>
                  <div>
                    <label style={labelStyle}>Description</label>
                    <input style={inputStyle} placeholder="Quiz description"
                      value={quizForm.description}
                      onChange={e => setQuizForm({ ...quizForm, description: e.target.value })} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={handleQuizSubmit} disabled={loading} style={btnStyle()}>
                    {loading ? 'Saving...' : editingQuiz ? 'Update Quiz' : 'Save Quiz'}
                  </button>
                  <button onClick={() => { setShowQuizForm(false); setEditingQuiz(null) }}
                    style={btnStyle('#6b7590')}>Cancel</button>
                </div>
              </div>
            )}
 
            {quizzes.length === 0 ? (
              <p style={{ color: '#6b7590', textAlign: 'center', padding: '40px' }}>No quizzes found</p>
            ) : (
              quizzes.map(quiz => (
                <div key={quiz.quizId} style={{
                  background: '#fff', border: '1.5px solid #e2e8f0',
                  borderRadius: '10px', padding: '16px 20px',
                  marginBottom: '10px', display: 'flex',
                  justifyContent: 'space-between', alignItems: 'center'
                }}>
                  <div>
                    <p style={{ fontWeight: '700', color: '#1a1f36' }}>{quiz.title}</p>
                    <p style={{ fontSize: '12px', color: '#6b7590' }}>
                      {getCatName(quiz.categoryId)} • ⏱ {quiz.timeLimitMinutes} mins • ⭐ {quiz.totalMarks} marks • Pass: {quiz.passingMarks}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => handleEditQuiz(quiz)}
                      style={{ padding: '7px 14px', borderRadius: '6px', background: '#eff6ff', color: '#4f8ef7', border: 'none', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>
                      Edit
                    </button>
                    <button onClick={() => handleDeleteQuiz(quiz.quizId)} disabled={loading}
                      style={{ padding: '7px 14px', borderRadius: '6px', background: '#fee2e2', color: '#dc2626', border: 'none', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
 
        {/* ── QUESTIONS ── */}
        {activeTab === 'Questions' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#1a1f36' }}>❓ Questions</h2>
                <p style={{ color: '#6b7590', fontSize: '13px' }}>Add MCQ questions with 4 options</p>
              </div>
              <button onClick={() => setShowQForm(!showQForm)} style={btnStyle()}>
                + Add Question
              </button>
            </div>
 
            {showQForm && (
              <div style={formBox}>
                <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#1a1f36', marginBottom: '16px' }}>
                  ➕ Add New MCQ Question
                </h3>
                <div style={{ marginBottom: '14px' }}>
                  <label style={labelStyle}>Select Quiz *</label>
                  <select style={inputStyle} value={qForm.quizId}
                    onChange={e => setQForm({ ...qForm, quizId: e.target.value })}>
                    <option value="">Select Quiz</option>
                    {quizzes.map(q => (
                      <option key={q.quizId} value={q.quizId}>{q.title}</option>
                    ))}
                  </select>
                </div>
                <div style={{ marginBottom: '14px' }}>
                  <label style={labelStyle}>Question Text *</label>
                  <textarea style={inputStyle} placeholder="Enter your question here"
                    value={qForm.questionText}
                    onChange={e => setQForm({ ...qForm, questionText: e.target.value })} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                  <div>
                    <label style={labelStyle}>Marks</label>
                    <input style={inputStyle} type="number" value={qForm.marks}
                      onChange={e => setQForm({ ...qForm, marks: e.target.value })} />
                  </div>
                  {/* <div>
                    <label style={labelStyle}>Sort Order</label>
                    <input style={inputStyle} type="number" value={qForm.sortOrder}
                      onChange={e => setQForm({ ...qForm, sortOrder: e.target.value })} />
                  </div> */}
                </div>
          
                          <label style={{ ...labelStyle, display: 'block', marginBottom: '10px' }}>
            Answer Options * (click radio = correct answer)
          </label>

          {/* ✅ Add / Remove Buttons */}
          <div style={{ marginBottom: '10px' }}>
            <button
              type="button"
              onClick={() =>
                setQForm({
                  ...qForm,
                  options: [...qForm.options, { optionText: '', isCorrect: false }]
                })
              }
            >
              + Add Option
            </button>

            {qForm.options.length > 2 && (
              <button
                type="button"
                style={{ marginLeft: '10px' }}
                onClick={() => {
                  const updated = qForm.options.slice(0, -1)
                  setQForm({ ...qForm, options: updated })
                }}
              >
                - Remove Option
              </button>
            )}
          </div>

          {/* ✅ Dynamic Options */}
          {qForm.options.map((opt, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '10px'
              }}
            >
              {/* ✅ Radio for correct answer */}
              <input
                type="radio"
                name="correct"
                checked={opt.isCorrect}
                onChange={() => {
                  const updated = qForm.options.map((o, index) => ({
                    ...o,
                    isCorrect: index === i
                  }))
                  setQForm({ ...qForm, options: updated })
                }}
                style={{ cursor: 'pointer', width: '16px', height: '16px' }}
              />

              {/* ✅ Option input */}
              <input
                style={{
                  ...inputStyle,
                  marginTop: '0',
                  flex: 1,
                  border: opt.isCorrect
                    ? '1.5px solid #4fc97e'
                    : '1.5px solid #e2e8f0',
                  background: opt.isCorrect ? '#f0fdf4' : '#fff'
                }}
                placeholder={`Option ${String.fromCharCode(65 + i)}`}
                value={opt.optionText}
                onChange={(e) => {
                  const updated = [...qForm.options]
                  updated[i] = { ...updated[i], optionText: e.target.value }
                  setQForm({ ...qForm, options: updated })
                }}
              />

                  {opt.isCorrect && (
                    <span
                      style={{
                        color: '#4fc97e',
                        fontSize: '12px',
                        fontWeight: '700',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      ✓ Correct
                    </span>
                  )}
                </div>
              ))}
 
                <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                  <button onClick={handleQuestionSubmit} disabled={loading} style={btnStyle()}>
                    {loading ? 'Saving...' : 'Save Question'}
                  </button>
                  <button onClick={() => setShowQForm(false)} style={btnStyle('#6b7590')}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
 
            {questions.length === 0 ? (
              <p style={{ color: '#6b7590', textAlign: 'center', padding: '40px' }}>No questions found</p>
            ) : (
              questions.map((q, idx) => (
                <div key={q.questionId} style={{
                  background: '#fff', border: '1.5px solid #e2e8f0',
                  borderRadius: '10px', padding: '18px 20px', marginBottom: '12px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: '700', color: '#1a1f36', marginBottom: '10px' }}>
                        Q{idx + 1}. {q.questionText}
                      </p>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                        {q.options?.map((opt, i) => (
                          <div key={i} style={{
                            padding: '7px 12px', borderRadius: '6px', fontSize: '12px',
                            background: opt.isCorrect ? '#f0fdf4' : '#f8fafc',
                            border: `1px solid ${opt.isCorrect ? '#4fc97e' : '#e2e8f0'}`,
  color: opt.isCorrect ? '#15803d' : '#374151',
                            fontWeight: opt.isCorrect ? '600' : '400'
                          }}>
                            {String.fromCharCode(65 + i)}. {opt.optionText}
                            {opt.isCorrect && ' ✓'}
                          </div>
                        ))}
                      </div>
                    </div>
                    <button onClick={() => handleEditQuestion(q)}
                      style={{ padding: '7px 14px', borderRadius: '6px', background: '#eff6ff', color: '#4f8ef7', border: 'none', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>
                      Edit
                    </button>
                    <button onClick={() => handleDeleteQuestion(q.questionId)} disabled={loading}
                      style={{ padding: '7px 14px', borderRadius: '6px', marginLeft: '16px', background: '#fee2e2', color: '#dc2626', border: 'none', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}


        {/* ── USERS TAB ── */}
{activeTab === 'Users' && (
  <div>
    <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#1a1f36', marginBottom: '6px' }}>
      👥 Registered Users
    </h2>
    <p style={{ color: '#6b7590', fontSize: '13px', marginBottom: '24px' }}>
      {users.length} registered user{users.length !== 1 ? 's' : ''}
    </p>
    {!selectedUser && (
      <input
        type="text"
        placeholder="Search users..."
        value={userSearch}
        onChange={(e) => setUserSearch(e.target.value)}
        style={{
          width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1.5px solid #e2e8f0',
          background: '#fff', color: '#374151', fontSize: '14px',outline: 'none', marginBottom: '20px'
        }}
      />
    )}
    {!selectedUser ? (
      // User List
      users.filter(u => u.username.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase())).map(u => (
        <div key={u.userId} style={{
          background: '#fff', border: '1.5px solid #e2e8f0',
          borderRadius: '10px', padding: '18px 20px',
          marginBottom: '10px', display: 'flex',
          justifyContent: 'space-between', alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div 
            style={{
              width: '40px', height: '40px', borderRadius: '50%',
              background: u.role === 'Admin' ? '#f0a045' : '#4f8ef7',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: '700', fontSize: '16px'
            }}>
              {u.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <p style={{ fontWeight: '700', color: '#1a1f36', fontSize: '14px' }}>
                {u.username}
                <span style={{
                  marginLeft: '8px', fontSize: '10px',
                  padding: '2px 8px', borderRadius: '10px',
                  background: u.role === 'Admin' ? '#fef9c3' : '#f0fdf4',
                  color: u.role === 'Admin' ? '#a16207' : '#15803d',
                  fontWeight: '700'
                }}>
                  {u.role}
                </span>
              </p>
              <p style={{ fontSize: '12px', color: '#6b7590', marginTop: '2px' }}>
                {u.email}
              </p>
              <p style={{ fontSize: '11px', color: '#6b7590', marginTop: '2px' }}>
                📝 {u.completedAttempts} completed • ✅ {u.passedQuizzes} passed
              </p>
            </div>
          </div>
 
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span style={{
              padding: '4px 10px', borderRadius: '12px', fontSize: '11px',
              fontWeight: '700',
              background: u.isActive ? '#dcfce7' : '#fee2e2',
              color: u.isActive ? '#15803d' : '#dc2626'
            }}>
              {u.isActive ? 'Active' : 'Blocked'}
            </span>
            <button onClick={() => viewUserAttempts(u)} style={{
              padding: '7px 14px', borderRadius: '6px',
              background: '#eff6ff', color: '#4f8ef7',
              border: 'none', fontSize: '12px',
              fontWeight: '600', cursor: 'pointer'
            }}>View</button>
            {u.role !== 'Admin' && (
              <button onClick={() => handleToggleStatus(u.userId)} style={{
                padding: '7px 14px', borderRadius: '6px',
                background: u.isActive ? '#fee2e2' : '#dcfce7',
                color: u.isActive ? '#dc2626' : '#15803d',
                border: 'none', fontSize: '12px',
                fontWeight: '600', cursor: 'pointer'
              }}>
                {u.isActive ? 'Block' : 'Unblock'}
              </button>
            )}
          </div>
        </div>
      ))
    ) : (
      // Selected User's Attempt Details
      <div>
        <button onClick={() => setSelectedUser(null)} style={{
          background: 'none', border: 'none', color: '#4f8ef7',
          fontSize: '14px', cursor: 'pointer',
          marginBottom: '20px', fontWeight: '600'
        }}>← Back to Users</button>
 
        <div style={{
          background: '#fff', borderRadius: '14px',
          padding: '20px 24px', marginBottom: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1a1f36' }}>
            {selectedUser.username}'s Quiz History
          </h3>
          <p style={{ fontSize: '13px', color: '#6b7590', marginTop: '4px' }}>
            {selectedUser.email}
          </p>
        </div>
 
        {userAttempts.length === 0 ? (
          <p style={{ color: '#6b7590', textAlign: 'center', padding: '40px' }}>
            No attempts yet
          </p>
        ) : (
          userAttempts.map(a => (
            <div key={a.attemptId} style={{
              background: '#fff', border: '1.5px solid #e2e8f0',
              borderRadius: '10px', padding: '16px 20px',
              marginBottom: '10px', display: 'flex',
              justifyContent: 'space-between', alignItems: 'center'
            }}>
              <div>
                <p style={{ fontWeight: '700', color: '#1a1f36', fontSize: '14px' }}>
                  {a.quizTitle}
                </p>
                <p style={{ fontSize: '12px', color: '#6b7590', marginTop: '4px' }}>
                  📅 {new Date(a.startedAt).toLocaleDateString('en-IN')}
                </p>
              </div>
              {a.status === 'submitted' && a.result ? (
                <div style={{ textAlign: 'right' }}>
                  <p style={{
                    fontSize: '18px', fontWeight: '800',
                    color: a.result.isPassed ? '#4fc97e' : '#e05c7a'
                  }}>
                    {a.result.percentage}%
                  </p>
                  <p style={{ fontSize: '11px', color: '#6b7590' }}>
                    {a.result.totalScore}/{a.result.maxScore}
                  </p>
                </div>
              ) : (
                <span style={{
                  padding: '4px 12px', borderRadius: '12px',
                  background: '#fffbeb', color: '#f0a045',
                  fontSize: '12px', fontWeight: '700'
                }}>
                  ⏳ In Progress
                </span>
              )}
            </div>
          ))
        )}
      </div>
    )}
  </div>
)}

 
      </div>
    </div>
  )
}
 
export default AdminDashboard
 