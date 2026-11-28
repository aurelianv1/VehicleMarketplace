import { Navigate, Outlet, useLocation } from 'react-router-dom'

import Spinner from '../components/Spinner'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute() {
  const { user, initializing } = useAuth()
  const location = useLocation()

  if (initializing) return <Spinner />

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />

  return <Outlet />
}
