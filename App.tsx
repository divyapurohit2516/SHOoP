import { Component, useEffect, useState, type ReactElement, type ReactNode } from 'react'
import { NavProvider, useNav } from './lib/nav'
import { AppProvider, useApp } from './lib/store'
import { BottomNav, ToastProvider, useToast } from './ui/ui'
import { Splash, Onboarding, Welcome, Login, CreateAccount, Otp, StudentVerify, VerifyStatus, VerifySuccess } from './screens/auth'
import { Personal, Academic, HomeLocation, PickupPref, SetupComplete } from './screens/setup'
import { Home } from './screens/home'
import { PickupSelect, DropSelect, DateSelect, TimeSelect, Results, RouteDetails, Seats, Summary, VerifyRequired, Expired } from './screens/search'
import { Payment, Processing, PaySuccess, TicketScreen, BookingDetails, Tracking, Boarding, Completed, Cancel, CancelSuccess, Reschedule, Refund } from './screens/booking'
import { Rides, Notifications, NotifDetail, Routes, RouteExplore, RouteMap } from './screens/rides'
import { Sos, Report, Profile, EditProfile, SavedLocations, PaymentHistory, Settings, Info, Offline } from './screens/misc'

const SCREENS: Record<string, (p: any) => ReactElement> = {
  splash: () => <Splash />,
  onboarding: () => <Onboarding />,
  welcome: () => <Welcome />,
  login: () => <Login />,
  createAccount: () => <CreateAccount />,
  otp: (p) => <Otp {...p} />,
  studentVerify: () => <StudentVerify />,
  verifyStatus: (p) => <VerifyStatus {...p} />,
  verifySuccess: () => <VerifySuccess />,
  personal: (p) => <Personal {...p} />,
  academic: () => <Academic />,
  homeLocation: (p) => <HomeLocation {...p} />,
  pickupPref: (p) => <PickupPref {...p} />,
  setupComplete: () => <SetupComplete />,
  home: () => <Home />,
  pickupSelect: () => <PickupSelect />,
  dropSelect: () => <DropSelect />,
  dateSelect: () => <DateSelect />,
  timeSelect: () => <TimeSelect />,
  results: (p) => <Results {...p} />,
  routeDetails: (p) => <RouteDetails {...p} />,
  seats: (p) => <Seats {...p} />,
  summary: () => <Summary />,
  verifyRequired: () => <VerifyRequired />,
  expired: () => <Expired />,
  payment: () => <Payment />,
  processing: (p) => <Processing {...p} />,
  paySuccess: (p) => <PaySuccess {...p} />,
  ticket: (p) => <TicketScreen {...p} />,
  booking: (p) => <BookingDetails {...p} />,
  tracking: (p) => <Tracking {...p} />,
  boarding: (p) => <Boarding {...p} />,
  completed: (p) => <Completed {...p} />,
  cancel: (p) => <Cancel {...p} />,
  cancelSuccess: (p) => <CancelSuccess {...p} />,
  reschedule: (p) => <Reschedule {...p} />,
  refund: (p) => <Refund {...p} />,
  rides: () => <Rides />,
  notifications: () => <Notifications />,
  notifDetail: (p) => <NotifDetail {...p} />,
  routes: () => <Routes />,
  routeExplore: (p) => <RouteExplore {...p} />,
  routeMap: (p) => <RouteMap {...p} />,
  sos: (p) => <Sos {...p} />,
  report: (p) => <Report {...p} />,
  profile: () => <Profile />,
  editProfile: () => <EditProfile />,
  savedLocations: () => <SavedLocations />,
  paymentHistory: () => <PaymentHistory />,
  settings: () => <Settings />,
  info: (p) => <Info {...p} />,
}
const OFFLINE_OK = new Set(['rides', 'ticket', 'booking', 'splash', 'onboarding', 'welcome'])

class Boundary extends Component<{ children: ReactNode; k: number; onReset: () => void }, { err: boolean; k: number }> {
  state = { err: false, k: this.props.k }
  static getDerivedStateFromError() { return { err: true } }
  static getDerivedStateFromProps(p: { k: number }, s: { k: number }) { return p.k !== s.k ? { err: false, k: p.k } : null }
  render() {
    if (!this.state.err) return this.props.children
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
        <h1 className="text-xl font-bold">Something went wrong</h1>
        <p className="text-mute">This screen could not be shown. Your data is safe.</p>
        <button onClick={this.props.onReset} className="h-12 rounded-2xl bg-lime px-6 font-semibold">Back to Home</button>
      </div>
    )
  }
}

function Router() {
  const nav = useNav()
  const { s, set } = useApp()
  const toast = useToast()
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])
  const offline = s.demo.offline || !online
  const top = nav.top
  const render = SCREENS[top.name] ?? SCREENS.home
  const showOffline = offline && s.loggedIn && !OFFLINE_OK.has(top.name)
  const retry = () => {
    if (!navigator.onLine) return toast('Still offline. Check your connection.', 'bad')
    set({ demo: { ...s.demo, offline: false } })
    setOnline(true)
  }
  return (
    <>
      <div key={top.k} className={`h-full ${nav.dir === 'push' ? 'anim-push' : nav.dir === 'back' ? 'anim-back' : 'anim-tab'}`}>
        <Boundary k={top.k} onReset={() => nav.reset('home')}>{showOffline ? <Offline onRetry={retry} /> : render(top.params ?? {})}</Boundary>
      </div>
      {offline && s.loggedIn && OFFLINE_OK.has(top.name) && !['splash', 'onboarding', 'welcome'].includes(top.name) && (
        <div role="status" className="absolute inset-x-4 top-3 z-[60] flex items-center justify-between rounded-2xl bg-ink px-4 py-2.5 text-xs font-semibold text-white shadow-lg"><span>Offline. Showing saved tickets.</span><button onClick={retry} className="font-bold text-lime underline">Retry</button></div>
      )}
      {!showOffline && <BottomNav />}
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <NavProvider initial="splash">
        <div className="flex h-full items-center justify-center sm:p-5">
          <div id="phone" className="relative h-full w-full overflow-hidden bg-white sm:h-[min(844px,100%)] sm:w-[390px] sm:rounded-[48px] sm:border-[10px] sm:border-ink sm:shadow-[0_30px_80px_rgba(0,0,0,0.25)]">
            <ToastProvider>
              <Router />
            </ToastProvider>
          </div>
        </div>
      </NavProvider>
    </AppProvider>
  )
}
