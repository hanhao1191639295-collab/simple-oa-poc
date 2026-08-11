import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'
import LeaveFormModal from '../components/LeaveFormModal.jsx'
import LeaveTable from '../components/LeaveTable.jsx'
import { PlusIcon } from '../components/Icons.jsx'

export default function LeaveRequestsPage({ createOpen, onCreateOpenChange }) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  const loadRows = useCallback(async () => {
    try {
      setError('')
      setRows(await api.getLeaveRequests())
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRows()
  }, [loadRows])

  async function createRequest(payload) {
    await api.createLeaveRequest(payload)
    await loadRows()
  }

  async function updateStatus(id, status) {
    setBusyId(id)
    try {
      setError('')
      await api.updateLeaveStatus(id, status)
      await loadRows()
    } catch (updateError) {
      setError(updateError.message)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className="page">
      <header className="page-header">
        <h1>请假管理</h1>
        <button className="primary-button" type="button" onClick={() => onCreateOpenChange(true)}>
          <PlusIcon />
          新建申请
        </button>
      </header>

      {error ? <div className="error-banner" role="alert">{error}</div> : null}
      {loading ? <div className="loading-state">正在加载申请…</div> : (
        <LeaveTable rows={rows} busyId={busyId} onUpdateStatus={updateStatus} />
      )}

      <LeaveFormModal
        open={createOpen}
        onClose={() => onCreateOpenChange(false)}
        onSubmit={createRequest}
      />
    </section>
  )
}
