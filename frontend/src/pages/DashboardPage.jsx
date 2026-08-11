import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { ArrowRightIcon, PlusIcon } from '../components/Icons.jsx'
import LeaveTable from '../components/LeaveTable.jsx'

const emptySummary = { total: 0, pending: 0, approved: 0, rejected: 0 }

export default function DashboardPage({ onOpenRequests, onCreate }) {
  const [data, setData] = useState({ summary: emptySummary, recent: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getDashboard()
      .then(setData)
      .catch((loadError) => setError(loadError.message))
      .finally(() => setLoading(false))
  }, [])

  const summaryItems = [
    ['申请总数', data.summary.total, 'total'],
    ['待审批', data.summary.pending, 'pending'],
    ['已通过', data.summary.approved, 'approved'],
    ['已驳回', data.summary.rejected, 'rejected'],
  ]

  return (
    <section className="page">
      <header className="page-header">
        <h1>工作台</h1>
        <button className="primary-button" type="button" onClick={onCreate}>
          <PlusIcon />
          新建申请
        </button>
      </header>

      {error ? <div className="error-banner" role="alert">{error}</div> : null}

      <div className="summary-band" aria-label="申请统计">
        {summaryItems.map(([label, value, tone]) => (
          <div className="summary-item" key={label}>
            <span>{label}</span>
            <strong className={`summary-${tone}`}>{loading ? '—' : value}</strong>
          </div>
        ))}
      </div>

      <section className="content-section">
        <h2>最近申请</h2>
        <LeaveTable rows={data.recent} compact />
        <button className="table-link" type="button" onClick={onOpenRequests}>
          查看全部申请
          <ArrowRightIcon />
        </button>
      </section>
    </section>
  )
}
