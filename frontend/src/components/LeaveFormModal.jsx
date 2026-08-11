import { useEffect, useState } from 'react'
import { CloseIcon } from './Icons.jsx'

const emptyForm = {
  applicant: '',
  leave_type: '',
  start_date: '',
  end_date: '',
  reason: '',
}

export default function LeaveFormModal({ open, onClose, onSubmit }) {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return undefined

    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.body.classList.add('modal-open')
    window.addEventListener('keydown', handleEscape)
    return () => {
      document.body.classList.remove('modal-open')
      window.removeEventListener('keydown', handleEscape)
    }
  }, [open, onClose])

  if (!open) return null

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (form.end_date < form.start_date) {
      setError('结束日期不能早于开始日期')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit(form)
      setForm(emptyForm)
      onClose()
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-request-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="modal-header">
          <h2 id="create-request-title">新建请假申请</h2>
          <button className="icon-button" type="button" onClick={onClose} aria-label="关闭">
            <CloseIcon />
          </button>
        </header>
        <form onSubmit={handleSubmit}>
          <label className="field">
            <span>申请人</span>
            <input
              autoFocus
              name="applicant"
              value={form.applicant}
              onChange={updateField}
              placeholder="请输入申请人"
              maxLength="40"
              required
            />
          </label>
          <label className="field">
            <span>请假类型</span>
            <select name="leave_type" value={form.leave_type} onChange={updateField} required>
              <option value="">请选择请假类型</option>
              <option value="年假">年假</option>
              <option value="事假">事假</option>
              <option value="病假">病假</option>
            </select>
          </label>
          <div className="date-fields">
            <label className="field">
              <span>开始日期</span>
              <input
                type="text"
                inputMode="numeric"
                name="start_date"
                value={form.start_date}
                onChange={updateField}
                placeholder="YYYY-MM-DD"
                pattern="\d{4}-\d{2}-\d{2}"
                required
              />
            </label>
            <label className="field">
              <span>结束日期</span>
              <input
                type="text"
                inputMode="numeric"
                name="end_date"
                value={form.end_date}
                onChange={updateField}
                placeholder="YYYY-MM-DD"
                pattern="\d{4}-\d{2}-\d{2}"
                required
              />
            </label>
          </div>
          <label className="field">
            <span>请假原因</span>
            <textarea
              name="reason"
              value={form.reason}
              onChange={updateField}
              placeholder="请输入请假原因"
              maxLength="200"
              rows="4"
              required
            />
          </label>
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <footer className="modal-actions">
            <button className="secondary-button" type="button" onClick={onClose}>取消</button>
            <button className="primary-button" type="submit" disabled={submitting}>
              {submitting ? '提交中…' : '提交申请'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}
