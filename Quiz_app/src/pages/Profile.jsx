import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProfile, updateProfile } from '../services/Api'
 
function Profile() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [message, setMessage] = useState({ text: '', type: '' })
  const [form, setForm] = useState({
    username: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
 
  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    fetchProfile()
  }, [])
 
  const fetchProfile = async () => {
    try {
      const res = await getProfile()
      setProfile(res.data)
      setForm(f => ({ ...f, username: res.data.username }))
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }
 
  const showMsg = (text, type = 'success') => {
    setMessage({ text, type })
    setTimeout(() => setMessage({ text: '', type: '' }), 3000)
  }
 
  const handleUpdate = async (e) => {
    e.preventDefault()
 
    if (form.newPassword && form.newPassword !== form.confirmPassword) {
      showMsg('New passwords do not match', 'error')
      return
    }
 
    if (form.newPassword && form.newPassword.length < 6) {
      showMsg('New password must be at least 6 characters', 'error')
      return
    }
 
    if (form.newPassword && !form.currentPassword) {
      showMsg('Please enter your current password', 'error')
      return
    }
 
    try {
      await updateProfile({
        username: form.username,
        currentPassword: form.currentPassword || '',
        newPassword: form.newPassword || ''
      })
 
      // Update localStorage
      const updatedUser = { ...user, username: form.username }
      localStorage.setItem('user', JSON.stringify(updatedUser))
 
      showMsg('✅ Profile updated successfully!')
      setEditing(false)
      setForm(f => ({
        ...f,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }))
      await fetchProfile()
    } catch (err) {
      showMsg('❌ ' + (err.response?.data || 'Update failed'), 'error')
    }
  }
 
  const inputStyle = {
    width: '100%', padding: '12px',
    border: '1.5px solid #e2e8f0', borderRadius: '8px',
    marginTop: '6px', fontSize: '14px', outline: 'none',
    background: '#fff'
  }
 
  const labelStyle = {
    fontSize: '13px', fontWeight: '600', color: '#374151'
  }
 
  if (loading) return (
    <div style={{ textAlign: 'center', padding: '80px', color: '#6b7590' }}>
      Loading profile...
    </div>
  )
 
  return (
    <div style={{
      minHeight: '100vh', background: '#f0f4f8',
      padding: '40px 24px'
    }}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
 
        {/* Back button */}
        <button
          onClick={() => navigate(user?.role === 'Admin' ? '/admin' : '/home')}
          style={{
            background: 'none', border: 'none',
            color: '#4f8ef7', fontSize: '14px',
            cursor: 'pointer', marginBottom: '24px',
            fontWeight: '600'
          }}
        >
          ← Back
        </button>
 
        {/* Profile Card */}
        <div style={{
          background: '#fff', borderRadius: '20px',
          boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
          overflow: 'hidden'
        }}>
 
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, #1a1f36 0%, #2d3561 100%)',
            padding: '40px 32px', textAlign: 'center'
          }}>
            <div style={{
              width: '80px', height: '80px',
              borderRadius: '50%',
              background: profile?.role === 'Admin' ? '#f0a045' : '#4f8ef7',
              display: 'flex', alignItems: 'center',
              justifyContent: 'center', margin: '0 auto 16px',
              fontSize: '32px', fontWeight: '800', color: '#fff',
              border: '4px solid rgba(255,255,255,0.2)'
            }}>
              {profile?.username?.charAt(0).toUpperCase()}
            </div>
            <h2 style={{ color: '#fff', fontSize: '22px', fontWeight: '800', marginBottom: '6px' }}>
              {profile?.username}
            </h2>
            <span style={{
              background: profile?.role === 'Admin'
                ? 'rgba(240,160,69,0.2)' : 'rgba(79,142,247,0.2)',
              color: profile?.role === 'Admin' ? '#f0a045' : '#93c5fd',
              padding: '4px 16px', borderRadius: '20px',
              fontSize: '12px', fontWeight: '700'
            }}>
              {profile?.role}
            </span>
          </div>
 
          {/* Info Section */}
          <div style={{ padding: '32px' }}>
 
            {/* Message */}
            {message.text && (
              <div style={{
                background: message.type === 'error' ? '#fee2e2' : '#dcfce7',
                border: `1px solid ${message.type === 'error' ? '#fca5a5' : '#86efac'}`,
                borderRadius: '8px', padding: '12px 16px',
                fontSize: '13px',
                color: message.type === 'error' ? '#dc2626' : '#15803d',
                marginBottom: '20px'
              }}>
                {message.text}
              </div>
            )}
 
            {!editing ? (
              /* View Mode */
              <div>
                <div style={{ marginBottom: '20px' }}>
                  <div style={{
                    display: 'grid', gridTemplateColumns: '1fr 1fr',
                    gap: '16px'
                  }}>
                    <div style={{
                      background: '#f8fafc', borderRadius: '10px',
                      padding: '16px'
                    }}>
                      <p style={{ fontSize: '11px', color: '#6b7590', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px' }}>
                        Username
                      </p>
                      <p style={{ fontSize: '16px', fontWeight: '700', color: '#1a1f36', marginTop: '4px' }}>
                        {profile?.username}
                      </p>
                    </div>
                    <div style={{
                      background: '#f8fafc', borderRadius: '10px',
                      padding: '16px'
                    }}>
                      <p style={{ fontSize: '11px', color: '#6b7590', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px' }}>
                        Role
                      </p>
                      <p style={{ fontSize: '16px', fontWeight: '700', color: '#1a1f36', marginTop: '4px' }}>
                        {profile?.role}
                      </p>
                    </div>
                    <div style={{
                      background: '#f8fafc', borderRadius: '10px',
                      padding: '16px', gridColumn: 'span 2'
                    }}>
                      <p style={{ fontSize: '11px', color: '#6b7590', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px' }}>
                        Email
                      </p>
                      <p style={{ fontSize: '16px', fontWeight: '700', color: '#1a1f36', marginTop: '4px' }}>
                        {profile?.email}
                      </p>
                    </div>
                    <div style={{
                      background: '#f8fafc', borderRadius: '10px',
                      padding: '16px', gridColumn: 'span 2'
                    }}>
                      <p style={{ fontSize: '11px', color: '#6b7590', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px' }}>
                        Member Since
                      </p>
                      <p style={{ fontSize: '16px', fontWeight: '700', color: '#1a1f36', marginTop: '4px' }}>
                        {new Date(profile?.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'long', year: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
 
                {/* History Button */}
                  <button
                    onClick={() => navigate('/history')}
                    style={{
                      width: '100%', padding: '13px',
                      background: '#1a1f36', color: '#fff',
                      border: 'none', borderRadius: '8px',
                      fontSize: '15px', fontWeight: '600',
                      cursor: 'pointer', marginBottom: '12px'
                    }}
                  >
                    📋 View Quiz History
                  </button>
                  
                  {/* Edit Profile button */}
                  <button
                    onClick={() => setEditing(true)}
                    style={{
                      width: '100%', padding: '13px',
                      background: '#4f8ef7', color: '#fff',
                      border: 'none', borderRadius: '8px',
                      fontSize: '15px', fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    ✏️ Edit Profile
                  </button>
              </div>
            ) : (
              /* Edit Mode */
              <form onSubmit={handleUpdate}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={labelStyle}>Username</label>
                  <input
                    style={inputStyle}
                    placeholder="Enter new username"
                    value={form.username}
                    onChange={e => setForm({ ...form, username: e.target.value })}
                  />
                </div>
 
                <div style={{
                  background: '#f8fafc', borderRadius: '10px',
                  padding: '16px', marginBottom: '16px'
                }}>
                  <p style={{ fontSize: '12px', fontWeight: '700', color: '#374151', marginBottom: '12px' }}>
                    🔒 Change Password (optional)
                  </p>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={labelStyle}>Current Password</label>
                    <input
                      type="password"
                      style={inputStyle}
                      placeholder="Enter current password"
                      value={form.currentPassword}
                      onChange={e => setForm({ ...form, currentPassword: e.target.value })}
                    />
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={labelStyle}>New Password</label>
                    <input
                      type="password"
                      style={inputStyle}
                      placeholder="Enter new password (min 6 chars)"
                      value={form.newPassword}
                      onChange={e => setForm({ ...form, newPassword: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Confirm New Password</label>
                    <input
                      type="password"
                      style={inputStyle}
                      placeholder="Confirm new password"
                      value={form.confirmPassword}
                      onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                    />
                  </div>
                </div>
 
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    type="submit"
                    style={{
                      flex: 1, padding: '13px',
                      background: '#4f8ef7', color: '#fff',
                      border: 'none', borderRadius: '8px',
                      fontSize: '15px', fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false)
                      setForm(f => ({
                        ...f,
                        currentPassword: '',
                        newPassword: '',
                        confirmPassword: ''
                      }))
                    }}
                    style={{
                      flex: 1, padding: '13px',
                      background: '#f1f5f9', color: '#374151',
                      border: '1.5px solid #e2e8f0',
                      borderRadius: '8px', fontSize: '15px',
                      fontWeight: '600', cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
 
export default Profile