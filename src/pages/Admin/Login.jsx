import { Localized } from '../../i18n/Language'
import { T } from '../../i18n/Language'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaLock, FaUser, FaEye, FaEyeSlash } from 'react-icons/fa'
import { toast } from '../../i18n/localizedToast'
import SEO from '../../components/common/SEO'
import { login } from '../../services/authService'
import AuthLayout from './AuthLayout'

/**
 * Admin Login Page
 * Authentication for admin panel access
 */
const Login = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await login(formData)
      if (response.success) {
        toast.success(response.message || 'Login successful!')
        navigate('/admin/dashboard')
      } else {
        toast.error(response.message || 'Login failed')
      }
    } catch (error) {
      console.error('Login error:', error)
      toast.error(error.response?.data?.message || error.message || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }
  return (
    <AuthLayout>
      <SEO title="Admin Login" noIndex />
      <div className="auth-heading">
        <span className="auth-step">
          <FaLock aria-hidden="true" />
        </span>
        <p className="auth-kicker">
          <T>WELCOME BACK</T>
        </p>
        <h1>
          <T>Admin Sign In</T>
        </h1>
        <p>
          <T>Access the Bismillah Spray Center dashboard.</T>
        </p>
      </div>
      {/* Login Form */}
      <form onSubmit={handleSubmit} className="auth-form" aria-busy={loading}>
        {/* Username */}
        <div>
          <label htmlFor="username" className="block text-sm font-medium text-[#0F172A] mb-2">
            <T>Username</T>
          </label>
          <div className="relative">
            <div className="login-input-icon absolute inset-y-0 start-0 ps-4 flex items-center pointer-events-none">
              <FaUser className="w-4 h-4 text-[#0F172A]/30" />
            </div>
            <Localized
              as="input"
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              dir="auto"
              autoComplete="username"
              className="w-full rounded-xl border border-primary/10 bg-white py-3 ps-11 pe-4 text-primary placeholder:text-primary/30 transition-all focus:border-primary-300/40 focus:outline-none focus:ring-2 focus:ring-primary-300/30"
              placeholder="Enter username"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-[#0F172A] mb-2">
            <T>Password</T>
          </label>
          <div className="relative">
            <div className="login-input-icon absolute inset-y-0 start-0 ps-4 flex items-center pointer-events-none">
              <FaLock className="w-4 h-4 text-[#0F172A]/30" />
            </div>
            <Localized
              as="input"
              type={showPassword ? 'text' : 'password'}
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              dir="auto"
              autoComplete="current-password"
              className="w-full rounded-xl border border-primary/10 bg-white py-3 ps-11 pe-12 text-primary placeholder:text-primary/30 transition-all focus:border-primary-300/40 focus:outline-none focus:ring-2 focus:ring-primary-300/30"
              placeholder="Enter password"
            />
            <Localized
              as="button"
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 end-0 pe-4 flex items-center text-[#0F172A]/30 hover:text-[#0F172A] transition-colors"
              aria-pressed={showPassword}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <FaEyeSlash className="w-4 h-4" /> : <FaEye className="w-4 h-4" />}
            </Localized>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="mt-2 w-full rounded-xl bg-primary py-3 text-base font-semibold text-white transition-colors hover:bg-primary-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <T>{loading ? 'Signing in...' : 'Sign In'}</T>
        </button>
        <Link to="/admin/forgot-password" className="login-inline-recovery">
          <T>Forgot password?</T>
        </Link>
      </form>
    </AuthLayout>
  )
}
export default Login
