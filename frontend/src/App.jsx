import { BrowserRouter, Routes, Route } from 'react-router-dom'

import MainLayout from './layouts/MainLayout'
import AdminLayout from './layouts/AdminLayout'
import ProtectedRoute from './components/ProtectedRoute'

import Home from './pages/Home'
import Explore from './pages/Explore'
import Watchlist from './pages/Watchlist'
import Trending from './pages/Trending'
import TopRated from './pages/TopRated'

import Login from './pages/Login'
import Signup from './pages/Signup'
import UserDashboard from './pages/UserDashboard'
import EditUserProfile from './pages/EditUserProfile'
import MyReviews from './pages/MyReviews'

import AdminDashboard from './pages/AdminDashboard'
import AdminUsers from './pages/AdminUsers'
import AdminMovies from './pages/AdminMovies'
import AdminReviews from './pages/AdminReviews'
import AdminProfile from './pages/AdminProfile'

import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* PUBLIC WEBSITE */}

        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/trending" element={<Trending />} />
          <Route path="/top-rated" element={<TopRated />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* LOGIN REQUIRED */}

          <Route element={<ProtectedRoute />}>
            <Route path="/watchlist" element={<Watchlist />} />
            <Route path="/dashboard" element={<UserDashboard />} />
            <Route path="/edit-profile" element={<EditUserProfile />} />
            <Route path="/my-reviews" element={<MyReviews />} />
          </Route>
        </Route>

        {/* ADMIN ONLY */}

        <Route element={<ProtectedRoute adminOnly />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/movies" element={<AdminMovies />} />
            <Route path="/admin/reviews" element={<AdminReviews />} />
            <Route path="/admin/profile" element={<AdminProfile />} />
          </Route>
        </Route>

        {/* PAGE NOT FOUND */}

        <Route
          path="*"
          element={
            <div style={{ textAlign: 'center', padding: '100px 20px' }}>
              <h1>404</h1>
              <h2>Page Not Found</h2>
              <a href="/">Go to Home</a>
            </div>
          }
        />

      </Routes>
    </BrowserRouter>
  )
}

export default App