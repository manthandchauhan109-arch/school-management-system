import { useState } from 'react'
import { SchoolProvider } from './context/SchoolContext'
import { Sidebar } from './components/layout/Sidebar'
import { Header } from './components/layout/Header'
import { Toast } from './components/ui/Toast'
import { Dashboard } from './pages/Dashboard'
import { Students } from './pages/Students'
import { Staff } from './pages/Staff'
import { Attendance } from './pages/Attendance'
import { Academics } from './pages/Academics'
import { Exams } from './pages/Exams'
import { Fees } from './pages/Fees'
import { Library } from './pages/Library'
import { Transport } from './pages/Transport'
import { Notices } from './pages/Notices'
import { Settings } from './pages/Settings'

function AppShell() {
  const [activePage, setActivePage] = useState('dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)

  function renderPage() {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard onNavigate={setActivePage} />
      case 'students':
        return <Students />
      case 'staff':
        return <Staff />
      case 'attendance':
        return <Attendance />
      case 'academics':
        return <Academics />
      case 'exams':
        return <Exams />
      case 'fees':
        return <Fees />
      case 'library':
        return <Library />
      case 'transport':
        return <Transport />
      case 'notices':
        return <Notices />
      case 'settings':
        return <Settings />
      default:
        return <Dashboard onNavigate={setActivePage} />
    }
  }

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          activePage={activePage}
          onOpenMobile={() => setMobileOpen(true)}
          onNavigate={setActivePage}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {renderPage()}
        </main>
      </div>
      <Toast />
    </div>
  )
}

export default function App() {
  return (
    <SchoolProvider>
      <AppShell />
    </SchoolProvider>
  )
}
