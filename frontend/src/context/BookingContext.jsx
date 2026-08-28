import { createContext, useContext, useState } from 'react'

const BookingContext = createContext(null)

// Holds in-progress booking selections as the customer moves through the guest
// flow: movie -> show -> seats -> details -> confirmation. Nothing here is
// persisted; a refresh mid-flow simply restarts the selection.
export function BookingProvider({ children }) {
  const [selection, setSelection] = useState({
    movie: null,
    show: null,
    seats: [],
    confirmation: null,
  })

  const setMovie = (movie) => setSelection((s) => ({ ...s, movie }))
  const setShow = (show) => setSelection((s) => ({ ...s, show, seats: [] }))
  const setSeats = (seats) => setSelection((s) => ({ ...s, seats }))
  const setConfirmation = (confirmation) => setSelection((s) => ({ ...s, confirmation }))
  const reset = () => setSelection({ movie: null, show: null, seats: [], confirmation: null })

  return (
    <BookingContext.Provider value={{ selection, setMovie, setShow, setSeats, setConfirmation, reset }}>
      {children}
    </BookingContext.Provider>
  )
}

export function useBooking() {
  const ctx = useContext(BookingContext)
  if (!ctx) throw new Error('useBooking must be used within BookingProvider')
  return ctx
}
