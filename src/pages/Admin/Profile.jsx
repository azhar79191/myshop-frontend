import { Localized } from '../../i18n/Language'
import { T } from '../../i18n/Language'
import { useEffect, useState } from 'react'
import { Camera, Eye, EyeOff, KeyRound, Save, UserRound } from 'lucide-react'
import { toast } from '../../i18n/localizedToast'
import SEO from '../../components/common/SEO'
import { getMe, getAdminUser, updatePassword, updateProfile } from '../../services/authService'

const inputClass =
  'w-full rounded-xl border border-primary-700 bg-white px-4 py-3 text-sm text-primary focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20'

const Profile = () => {
  const [admin, setAdmin] = useState(() => getAdminUser() || {})
  const [photo, setPhoto] = useState(null)
  const [profileSaving, setProfileSaving] = useState(false)
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [visiblePasswords, setVisiblePasswords] = useState({})
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [preview, setPreview] = useState(admin.profileImage || '')

  useEffect(() => {
    let objectUrl
    if (photo) {
      objectUrl = URL.createObjectURL(photo)
      setPreview(objectUrl)
    }
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [photo])

  useEffect(() => {
    getMe()
      .then((response) => {
        const currentAdmin = response.data
        setAdmin(currentAdmin)
        setPreview(currentAdmin.profileImage || '')
        localStorage.setItem('adminUser', JSON.stringify(currentAdmin))
      })
      .catch((error) => {
        toast.error(error.response?.data?.message || 'Could not load your profile')
      })
  }, [])

  const handleProfileSave = async (event) => {
    event.preventDefault()
    setProfileSaving(true)
    try {
      const updated = await updateProfile({
        fullName: admin.fullName,
        email: admin.email,
        image: photo,
      })
      setAdmin(updated)
      setPhoto(null)
      setPreview(updated.profileImage || '')
      toast.success('Profile updated')
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Could not update profile')
    } finally {
      setProfileSaving(false)
    }
  }

  const handlePasswordSave = async (event) => {
    event.preventDefault()
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New password and confirmation do not match')
      return
    }
    if (passwords.newPassword.length < 12) {
      toast.error('New password must be at least 12 characters')
      return
    }

    setPasswordSaving(true)
    try {
      const response = await updatePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      })
      toast.success(response.message || 'Password updated')
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Could not update password')
    } finally {
      setPasswordSaving(false)
    }
  }

  return (
    <>
      <SEO title="Admin Profile" noIndex />
      <div className="mx-auto max-w-4xl space-y-6">
        <header>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-700">
            <T>Account</T>
          </p>
          <h1 className="text-3xl font-display font-bold text-primary">
            <T>My Profile</T>
          </h1>
          <p className="mt-2 text-sm text-[#6f7e75]">
            <T>Manage your profile details, photo, and password.</T>
          </p>
        </header>

        <form
          onSubmit={handleProfileSave}
          className="space-y-6 rounded-2xl border border-[#e6e2d8] bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-primary-800 text-primary">
              {preview ? (
                <Localized
                  as="img"
                  src={preview}
                  alt="Admin profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserRound size={36} />
              )}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-primary-700 px-4 py-3 text-sm font-semibold text-primary hover:bg-primary-800">
              <Camera size={17} />
              <T> Choose profile photo</T>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (!file) return
                  if (file.size > 5 * 1024 * 1024) {
                    toast.error('Profile photo must be smaller than 5MB')
                    event.target.value = ''
                    return
                  }
                  setPhoto(file)
                }}
              />
            </label>
            <span className="text-xs text-primary-300">
              <T>JPEG, PNG, or WebP. Maximum size 5MB.</T>
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-primary">
                <T>Full name</T>
              </span>
              <input
                placeholder="e.g., Ahmed Ali"
                className={inputClass}
                required
                maxLength={100}
                value={admin.fullName || ''}
                onChange={(event) =>
                  setAdmin((previous) => ({ ...previous, fullName: event.target.value }))
                }
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-primary">
                <T>Email</T>
              </span>
              <input
                placeholder="e.g., name@example.com"
                className={inputClass}
                required
                type="email"
                value={admin.email || ''}
                onChange={(event) =>
                  setAdmin((previous) => ({ ...previous, email: event.target.value }))
                }
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-primary">
                <T>Username</T>
              </span>
              <input
                className={`${inputClass} bg-primary-800`}
                readOnly
                value={admin.username || ''}
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-primary">
                <T>Role</T>
              </span>
              <input
                className={`${inputClass} bg-primary-800`}
                readOnly
                value={admin.role || 'admin'}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={profileSaving}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-50 disabled:opacity-60"
          >
            <Save size={16} /> <T>{profileSaving ? 'Saving…' : 'Save profile'}</T>
          </button>
        </form>

        <form
          onSubmit={handlePasswordSave}
          className="space-y-5 rounded-2xl border border-[#e6e2d8] bg-white p-5 shadow-sm sm:p-7"
        >
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-primary">
              <KeyRound size={19} />
              <T> Change password</T>
            </h2>
            <p className="mt-1 text-sm text-primary-300">
              <T>Enter your current password to set a new one.</T>
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              ['Current password', 'currentPassword'],
              ['New password', 'newPassword'],
              ['Confirm new password', 'confirmPassword'],
            ].map(([label, key]) => (
              <label key={key} className="space-y-2">
                <span className="text-sm font-medium text-primary">
                  <T>{label}</T>
                </span>
                <span className="relative block">
                  <input
                    placeholder={
                      key === 'currentPassword'
                        ? 'Enter your current password'
                        : key === 'confirmPassword'
                          ? 'Re-enter your new password'
                          : 'Create a password (12–72 characters)'
                    }
                    className={`${inputClass} pr-12`}
                    type={visiblePasswords[key] ? 'text' : 'password'}
                    autoComplete={key === 'currentPassword' ? 'current-password' : 'new-password'}
                    required
                    minLength={key === 'currentPassword' ? undefined : 12}
                    value={passwords[key]}
                    onChange={(event) =>
                      setPasswords((previous) => ({ ...previous, [key]: event.target.value }))
                    }
                  />
                  <Localized
                    as="button"
                    type="button"
                    onClick={() =>
                      setVisiblePasswords((previous) => ({ ...previous, [key]: !previous[key] }))
                    }
                    className="absolute inset-y-0 right-0 flex items-center px-4 text-primary-300 transition hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    aria-label={`${visiblePasswords[key] ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
                    aria-pressed={Boolean(visiblePasswords[key])}
                  >
                    {visiblePasswords[key] ? <EyeOff size={18} /> : <Eye size={18} />}
                  </Localized>
                </span>
              </label>
            ))}
          </div>
          <button
            type="submit"
            disabled={passwordSaving}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-50 disabled:opacity-60"
          >
            <KeyRound size={16} /> <T>{passwordSaving ? 'Updating…' : 'Update password'}</T>
          </button>
        </form>
      </div>
    </>
  )
}

export default Profile
