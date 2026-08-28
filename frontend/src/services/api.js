import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

export const api = axios.create({ baseURL })

// Attach the admin JWT (if present) to every request. Public customer endpoints
// simply ignore the header on the backend.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && window.location.pathname.startsWith('/admin')) {
      localStorage.removeItem('admin_token')
      if (!window.location.pathname.includes('/admin/login')) {
        window.location.href = '/admin/login'
      }
    }
    return Promise.reject(err)
  }
)

function unwrap(promise) {
  return promise.then((res) => res.data.data)
}

export const MovieAPI = {
  list: () => unwrap(api.get('/movies')),
  get: (id) => unwrap(api.get(`/movies/${id}`)),
}

export const CinemaAPI = {
  list: () => unwrap(api.get('/cinemas')),
}

export const ShowAPI = {
  forMovie: (movieId, date) => unwrap(api.get(`/movies/${movieId}/shows`, { params: date ? { date } : {} })),
  get: (showId) => unwrap(api.get(`/shows/${showId}`)),
  seats: (showId) => unwrap(api.get(`/shows/${showId}/seats`)),
}

export const BookingAPI = {
  create: (payload) => unwrap(api.post('/bookings', payload)),
  lookup: (bookingReference, mobile) =>
    unwrap(api.get('/bookings/lookup', { params: { bookingReference, mobile } })),
}

export const AdminAPI = {
  login: (username, password) => unwrap(api.post('/admin/auth/login', { username, password })),
  dashboard: () => unwrap(api.get('/admin/dashboard')),
  movies: {
    list: () => unwrap(api.get('/admin/movies')),
    create: (m) => unwrap(api.post('/admin/movies', m)),
    update: (id, m) => unwrap(api.put(`/admin/movies/${id}`, m)),
    remove: (id) => unwrap(api.delete(`/admin/movies/${id}`)),
  },
  cinemas: {
    list: () => unwrap(api.get('/admin/cinemas')),
    create: (c) => unwrap(api.post('/admin/cinemas', c)),
    update: (id, c) => unwrap(api.put(`/admin/cinemas/${id}`, c)),
    remove: (id) => unwrap(api.delete(`/admin/cinemas/${id}`)),
    screens: (id) => unwrap(api.get(`/admin/cinemas/${id}/screens`)),
  },
  screens: {
    create: (cinemaId, s) => unwrap(api.post(`/admin/screens/cinema/${cinemaId}`, s)),
    update: (id, s) => unwrap(api.put(`/admin/screens/${id}`, s)),
  },
  shows: {
    list: () => unwrap(api.get('/admin/shows')),
    create: (s) => unwrap(api.post('/admin/shows', s)),
    update: (id, s) => unwrap(api.put(`/admin/shows/${id}`, s)),
    remove: (id) => unwrap(api.delete(`/admin/shows/${id}`)),
  },
  bookings: {
    list: () => unwrap(api.get('/admin/bookings')),
  },
}

export function extractErrorMessage(err) {
  return err?.response?.data?.message || 'Something went wrong. Please try again.'
}
