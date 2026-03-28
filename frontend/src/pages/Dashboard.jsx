import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { taskApi } from '../api'
import { useAuth } from '../context/AuthContext'
import TaskModal from '../components/TaskModal'

const STATUS_LABELS = {
  all: 'All',
  pending: 'Pending',
  'in-progress': 'In Progress',
  done: 'Done',
}

const StatusBadge = ({ status }) => (
  <span className={`status-badge status-${status}`}>
    {STATUS_LABELS[status] || status}
  </span>
)

export default function Dashboard() {
  const { user, logout } = useAuth()
  const [tasks, setTasks] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 9 }
      if (filter !== 'all') params.status = filter
      const { data } = await taskApi.getAll(params)
      setTasks(data.data)
      setTotal(data.total)
      setPages(data.pages)
    } catch {
      toast.error('Failed to load tasks.')
    } finally {
      setLoading(false)
    }
  }, [filter, page])

  useEffect(() => { fetchTasks() }, [fetchTasks])
  useEffect(() => { setPage(1) }, [filter])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task? This cannot be undone.')) return
    try {
      await taskApi.delete(id)
      toast.success('Task deleted.')
      fetchTasks()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed.')
    }
  }

  const openCreate = () => { setEditingTask(null); setModalOpen(true) }
  const openEdit = (task) => { setEditingTask(task); setModalOpen(true) }

  const handleModalSave = async (formData) => {
    try {
      if (editingTask) {
        await taskApi.update(editingTask._id, formData)
        toast.success('Task updated!')
      } else {
        await taskApi.create(formData)
        toast.success('Task created!')
      }
      setModalOpen(false)
      fetchTasks()
    } catch (err) {
      const msg = err.response?.data?.message || 'Operation failed.'
      const errors = err.response?.data?.errors
      if (errors?.length) errors.forEach((e) => toast.error(e))
      else toast.error(msg)
      throw err
    }
  }

  const statsByStatus = tasks.reduce(
    (acc, t) => { acc[t.status] = (acc[t.status] || 0) + 1; return acc },
    {}
  )

  return (
    <div className="dashboard">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-brand">
          <div className="nav-logo-icon">✓</div>
          TaskManager
        </div>
        <div className="navbar-right">
          <div className="user-chip">
            <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <span style={{ fontSize: 13 }}>{user?.name}</span>
            <span className={`role-badge ${user?.role}`}>{user?.role}</span>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={logout}>
            Sign Out
          </button>
        </div>
      </nav>

      <main className="main-content">
        {/* Header */}
        <div className="page-header">
          <div>
            <h1 className="page-title">Task Board</h1>
            <p className="page-subtitle">
              {total} task{total !== 1 ? 's' : ''} total
              {user?.role === 'admin' && ' · Admin access enabled'}
            </p>
          </div>
          <button className="btn btn-primary" onClick={openCreate} style={{ width: 'auto' }}>
            + New Task
          </button>
        </div>

        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-value">{total}</span>
            <span className="stat-label">Total Tasks</span>
          </div>
          <div className="stat-card">
            <span className="stat-value" style={{ color: 'var(--pending)' }}>
              {statsByStatus['pending'] || 0}
            </span>
            <span className="stat-label">Pending</span>
          </div>
          <div className="stat-card">
            <span className="stat-value" style={{ color: 'var(--in-progress)' }}>
              {statsByStatus['in-progress'] || 0}
            </span>
            <span className="stat-label">In Progress</span>
          </div>
          <div className="stat-card">
            <span className="stat-value" style={{ color: 'var(--done)' }}>
              {statsByStatus['done'] || 0}
            </span>
            <span className="stat-label">Done</span>
          </div>
        </div>

        {/* Filter bar */}
        <div className="filter-bar">
          {Object.keys(STATUS_LABELS).map((s) => (
            <button
              key={s}
              className={`filter-btn ${filter === s ? 'active' : ''}`}
              onClick={() => setFilter(s)}
            >
              {STATUS_LABELS[s]}
            </button>
          ))}
        </div>

        {/* Task grid */}
        <div className="tasks-grid">
          {loading ? (
            <div className="empty-state">
              <span className="empty-state-icon">⏳</span>
              <h3>Loading tasks…</h3>
            </div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">📋</span>
              <h3>No tasks yet</h3>
              <p>Click <strong>+ New Task</strong> to get started</p>
            </div>
          ) : (
            tasks.map((task) => (
              <div key={task._id} className="task-card">
                <div className="task-card-header">
                  <h3 className="task-title">{task.title}</h3>
                  <StatusBadge status={task.status} />
                </div>

                {task.description && (
                  <p className="task-description">{task.description}</p>
                )}

                <div className="task-footer">
                  <div className="task-meta">
                    <span className="task-creator">
                      by {task.createdBy?.name || 'Unknown'}
                    </span>
                    <span className="task-date">
                      {new Date(task.createdAt).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric'
                      })}
                    </span>
                  </div>

                  <div className="task-actions">
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => openEdit(task)}
                      title="Edit task"
                    >
                      ✏️ Edit
                    </button>
                    {user?.role === 'admin' && (
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(task._id)}
                        title="Delete task (admin only)"
                      >
                        🗑 Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div className="pagination">
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setPage((p) => p - 1)}
              disabled={page === 1}
            >
              ← Prev
            </button>
            <span className="page-info">Page {page} of {pages}</span>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setPage((p) => p + 1)}
              disabled={page === pages}
            >
              Next →
            </button>
          </div>
        )}
      </main>

      {/* Task Modal */}
      {modalOpen && (
        <TaskModal
          task={editingTask}
          onSave={handleModalSave}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  )
}
