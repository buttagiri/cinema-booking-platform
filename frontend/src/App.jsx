import { Routes, Route } from 'react-router-dom'
import SiteLayout from './layouts/SiteLayout.jsx'
import AdminLayout from './layouts/AdminLayout.jsx'
import Home from './pages/Home.jsx'
import Movies from './pages/Movies.jsx'
import MovieDetails from './pages/MovieDetails.jsx'
import ShowSelection from './pages/ShowSelection.jsx'
import SeatSelection from './pages/SeatSelection.jsx'
import CustomerDetails from './pages/CustomerDetails.jsx'
import Confirmation from './pages/Confirmation.jsx'
import Ticket from './pages/Ticket.jsx'
import BookingLookup from './pages/BookingLookup.jsx'
import NotFound from './pages/NotFound.jsx'

import AdminLogin from './pages/admin/AdminLogin.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import AdminMovies from './pages/admin/AdminMovies.jsx'
import AdminCinemas from './pages/admin/AdminCinemas.jsx'
import AdminShows from './pages/admin/AdminShows.jsx'
import AdminBookings from './pages/admin/AdminBookings.jsx'
import RequireAdmin from './components/RequireAdmin.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/movies" element={<Movies />} />
        <Route path="/movies/:movieId" element={<MovieDetails />} />
        <Route path="/movies/:movieId/shows" element={<ShowSelection />} />
        <Route path="/shows/:showId/seats" element={<SeatSelection />} />
        <Route path="/shows/:showId/details" element={<CustomerDetails />} />
        <Route path="/booking/:bookingReference/confirmation" element={<Confirmation />} />
        <Route path="/booking/:bookingReference/ticket" element={<Ticket />} />
        <Route path="/my-booking" element={<BookingLookup />} />
      </Route>

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="movies" element={<AdminMovies />} />
        <Route path="cinemas" element={<AdminCinemas />} />
        <Route path="shows" element={<AdminShows />} />
        <Route path="bookings" element={<AdminBookings />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
