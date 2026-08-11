import StatusBadge from './StatusBadge.jsx'

function formatDateRange(startDate, endDate) {
  return startDate === endDate ? startDate : `${startDate} 至 ${endDate}`
}

export default function LeaveTable({ rows, compact = false, busyId, onUpdateStatus }) {
  return (
    <div className="table-frame">
      <div className="table-scroll">
        <table className="leave-table">
          <thead>
            <tr>
              <th>申请人</th>
              <th>请假类型</th>
              <th>请假日期</th>
              {compact ? null : <th>原因</th>}
              <th>状态</th>
              {compact ? null : <th>操作</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.applicant}</td>
                <td>{row.leave_type}</td>
                <td className="date-cell">
                  {formatDateRange(row.start_date, row.end_date)}
                </td>
                {compact ? null : <td>{row.reason}</td>}
                <td><StatusBadge status={row.status} /></td>
                {compact ? null : (
                  <td className="action-cell">
                    {row.status === 'pending' ? (
                      <>
                        <button
                          className="text-action approve-action"
                          type="button"
                          disabled={busyId === row.id}
                          onClick={() => onUpdateStatus(row.id, 'approved')}
                        >
                          通过
                        </button>
                        <button
                          className="text-action reject-action"
                          type="button"
                          disabled={busyId === row.id}
                          onClick={() => onUpdateStatus(row.id, 'rejected')}
                        >
                          驳回
                        </button>
                      </>
                    ) : null}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
