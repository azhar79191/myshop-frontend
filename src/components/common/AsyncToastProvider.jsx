import { lazy, Suspense, useEffect } from 'react'

const ToastContainer = lazy(() =>
  import('react-toastify').then((mod) => ({ default: mod.ToastContainer })),
)

const AsyncToastProvider = () => {
  useEffect(() => {
    import('react-toastify/dist/ReactToastify.css')
  }, [])

  return (
    <Suspense fallback={null}>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
        toastStyle={{
          background: 'rgb(var(--theme-primary-rgb))',
          color: '#F8FAFC',
          border: '1px solid rgb(var(--theme-accent-rgb))',
        }}
      />
    </Suspense>
  )
}

export default AsyncToastProvider
