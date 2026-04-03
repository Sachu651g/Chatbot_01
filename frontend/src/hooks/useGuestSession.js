const GUEST_KEY = 'guest_message_count'
const GUEST_LIMIT = 5

export function useGuestSession() {
  const getCount = () => parseInt(sessionStorage.getItem(GUEST_KEY) || '0', 10)
  const incrementGuest = () => sessionStorage.setItem(GUEST_KEY, String(getCount() + 1))
  const isGuestLimitReached = () => getCount() >= GUEST_LIMIT
  const guestCount = getCount()
  return { guestCount, incrementGuest, isGuestLimitReached }
}
