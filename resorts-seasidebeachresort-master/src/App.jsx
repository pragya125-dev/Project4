import { BrowserRouter as Router, Routes, Route, Outlet, Navigate } from 'react-router-dom'
import './App.css'
import Header from './Components/Header/Header'
import About from './Components/About/About'
import Room from './Components/Rooms/Room'
import Gallery from './Components/Gallery/Gallery'
import Comments from './Components/Comments/Comments'
import MainPage from './Components/Routes/MainPage'
import Footer from './Components/Footer/Footer'
import Contact from './Components/Contact/Contact'
import Nearby from './Components/Nearby/nearby'
import Service from './Components/Services/service'
import Booking from './Components/Booking/Booking'
import Dashboard from './Components/Dashboard/Dashboard'
import AdminLogin from './Components/Admin/AdminLogin'
import AdminLayout from './Components/Admin/AdminLayout'
import AdminRooms from './Components/Admin/AdminRooms'
import AdminCustomers from './Components/Admin/AdminCustomers'
import AdminBookings from './Components/Admin/AdminBookings'

function SiteLayout() {
  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  )
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="admin" element={<Outlet />}>
          <Route path="login" element={<AdminLogin />} />
          <Route element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/rooms" replace />} />
            <Route path="rooms" element={<AdminRooms />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="bookings" element={<AdminBookings />} />
          </Route>
        </Route>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<MainPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/rooms" element={<Room />} />
          <Route path="/Contact" element={<Contact />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/comments" element={<Comments />} />
          <Route path="/header" element={<Header />} />
          <Route path="/nearby" element={<Nearby />} />
          <Route path="/service" element={<Service />} />
          <Route path="/book" element={<Booking />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
