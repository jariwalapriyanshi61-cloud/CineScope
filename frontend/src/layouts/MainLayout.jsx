import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'

function MainLayout() {
  return (
    <div className="main-layout">
      <Navbar />

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        <h2>CineScope</h2>
        <p>Discover Movies. Experience Stories.</p>
        <span>© 2026 CineScope. All rights reserved.</span>
      </footer>
    </div>
  )
}

export default MainLayout