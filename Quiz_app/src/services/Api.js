import axios from 'axios'

// Create Axios instance
const API = axios.create({
  baseURL: 'http://localhost:5073/api', // change to full URL if needed
  headers: {
    'Content-Type': 'application/json'
  }
})

/**
 * Request Interceptor
 * Automatically attach token if available
 */
API.interceptors.request.use(
  (config) => {
    config.headers = config.headers || {}
    const user = localStorage.getItem('user')

    if (user) {
      try {
        const parsed = JSON.parse(user)

        // support different response shapes (token, Token, accessToken)
        const token = parsed?.token || parsed?.Token || parsed?.accessToken || parsed?.AccessToken
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
      } catch (error) {
        console.error('Invalid user data in localStorage')
      }
    }

    return config
  },
  (error) => Promise.reject(error)
)

/**
 * Optional: Response Interceptor (handles global errors)
 */
API.interceptors.response.use(
  (response) => response,
  (error) => {
    // Example: auto logout on 401 Unauthorized
    if (error.response && error.response.status === 401) {
      console.warn('Unauthorized! Logging out...')
      localStorage.removeItem('user')
      // optionally redirect: window.location.href = '/login'
    }

    return Promise.reject(error)
  }
)

/* ================= AUTH ================= */
export const register = (data) => API.post('/auth/register', data)
export const login = (data) => API.post('/auth/login', data)

/* ================= LEVELS ================= */
export const getLevels = () => API.get('/levels')
export const createLevel = (data) => API.post('/levels', data)
export const updateLevel = (id, data) => API.put(`/levels/${id}`, data)
export const deleteLevel = (id) => API.delete(`/levels/${id}`)

/* ================= CATEGORIES ================= */
export const getCategories = () => API.get('/categories')
export const getCategoriesByLevel = (id) =>
  API.get(`/categories/bylevel/${id}`)
export const createCategory = (data) => API.post('/categories', data)
export const updateCategory = (id, data) =>
  API.put(`/categories/${id}`, data)
export const deleteCategory = (id) => API.delete(`/categories/${id}`)

/* ================= QUIZZES ================= */
export const getQuizzes = () => API.get('/quizzes')
export const getQuizzesByCategory = (id) =>
  API.get(`/quizzes/bycategory/${id}`)
export const createQuiz = (data) => API.post('/quizzes', data)
export const updateQuiz = (id, data) =>
  API.put(`/quizzes/${id}`, data)
export const deleteQuiz = (id) => API.delete(`/quizzes/${id}`)

/* ================= QUESTIONS ================= */
export const getAllQuestions = () => API.get('/questions')
export const getQuestionsByQuiz = (id) =>
  API.get(`/questions/byquiz/${id}`)
export const createQuestion = (data) => API.post('/questions', data)
export const deleteQuestion = (id) => API.delete(`/questions/${id}`)

/* ================= ATTEMPTS ================= */
export const startAttempt = (data) =>
  API.post('/attempts/start', data)

export const submitAnswer = (attemptId, data) =>
  API.post(`/attempts/${attemptId}/answer`, data)

export const submitQuiz = (attemptId) =>
  API.post(`/attempts/${attemptId}/submit`)


export const getMyAttempts = () =>
  API.get('/attempts')

export const getProfile = () => API.get('/auth/profile')
export const updateProfile = (data, config = {}) =>
  API.put('/auth/profile', data, config)

export const getLeaderboard = (quizId) => API.get(`/leaderboard/${quizId}`)
export const getGlobalLeaderboard = () => API.get('/leaderboard/global')


export const getAllUsers = () => API.get('/users')
export const getUserAttempts = (userId) => API.get(`/users/${userId}/attempts`)
export const toggleUserStatus = (userId) => API.put(`/users/${userId}/toggle-status`)
