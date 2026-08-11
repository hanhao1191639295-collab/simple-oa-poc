const statusLabels = {
  pending: '待审批',
  approved: '已通过',
  rejected: '已驳回',
}

export default function StatusBadge({ status }) {
  return <span className={`status status-${status}`}>{statusLabels[status]}</span>
}
