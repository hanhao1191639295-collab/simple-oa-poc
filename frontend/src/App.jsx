import { useEffect, useState } from 'react'
import AppShell from './components/AppShell.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import LeaveRequestsPage from './pages/LeaveRequestsPage.jsx'

function pageFromHash() {
  return window.location.hash === '#/requests' ? 'requests' : 'dashboard'
}

export default function App() {
  const [page, setPage] = useState(pageFromHash)
  const [createOpen, setCreateOpen] = useState(false)

  useEffect(() => {
    const handleHashChange = () => setPage(pageFromHash())
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  function navigate(nextPage) {
    window.location.hash = nextPage === 'requests' ? '/requests' : '/'
    setPage(nextPage)
  }

  function openCreateForm() {
    navigate('requests')
    setCreateOpen(true)
  }

  return (
    <AppShell activePage={page} onNavigate={navigate}>
      {page === 'dashboard' ? (
        <DashboardPage
          onOpenRequests={() => navigate('requests')}
          onCreate={openCreateForm}
        />
      ) : (
        <LeaveRequestsPage
          createOpen={createOpen}
          onCreateOpenChange={setCreateOpen}
        />
      )}
    </AppShell>
  )
}
