import { useEffect, useState } from 'react'

function App() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const [editingTaskId, setEditingTaskId] = useState(null)
  const [editingTitle, setEditingTitle] = useState('')
  const [editingDescription, setEditingDescription] = useState('')

  const [taskComments, setTaskComments] = useState({})
  const [commentText, setCommentText] = useState({})
  const [commentAuthor, setCommentAuthor] = useState({})

  const [editingCommentId, setEditingCommentId] = useState(null)
  const [editingCommentText, setEditingCommentText] = useState('')
  const [editingCommentAuthor, setEditingCommentAuthor] = useState('')

  // ---------- API HELPERS ----------
  const fetchCommentsForTask = async (taskId) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/comments`)
      if (!res.ok) throw new Error('Failed to load comments')
      const data = await res.json()

      setTaskComments((prev) => ({ ...prev, [taskId]: data }))
    } catch (err) {
      setError(err.message)
    }
  }

  const fetchTasks = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/tasks')
      if (!res.ok) throw new Error('Failed to load tasks')
      const data = await res.json()
      setTasks(data)

      data.forEach((t) => fetchCommentsForTask(t.id))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  // ---------- TASK HANDLERS ----------
  const handleCreateTask = async (e) => {
    e.preventDefault()
    if (!title.trim()) return

    await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description }),
    })

    setTitle('')
    setDescription('')
    fetchTasks()
  }

  const startEditTask = (task) => {
    setEditingTaskId(task.id)
    setEditingTitle(task.title)
    setEditingDescription(task.description || '')
  }

  const handleUpdateTask = async (taskId) => {
    await fetch(`/api/tasks/${taskId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: editingTitle,
        description: editingDescription,
      }),
    })

    setEditingTaskId(null)
    setEditingTitle('')
    setEditingDescription('')

    fetchTasks()
  }

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return

    await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' })

    fetchTasks()
  }

  // ---------- COMMENT HANDLERS ----------
  const handleCreateComment = async (taskId) => {
    const text = (commentText[taskId] || '').trim()
    const author = (commentAuthor[taskId] || '').trim()

    if (!text) return

    await fetch(`/api/tasks/${taskId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, author }),
    })

    setCommentText((prev) => ({ ...prev, [taskId]: '' }))
    setCommentAuthor((prev) => ({ ...prev, [taskId]: '' }))

    fetchCommentsForTask(taskId)
  }

  const startEditComment = (comment) => {
    setEditingCommentId(comment.id)
    setEditingCommentText(comment.text)
    setEditingCommentAuthor(comment.author || '')
  }

  const handleUpdateComment = async (commentId, taskId) => {
    await fetch(`/api/comments/${commentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: editingCommentText,
        author: editingCommentAuthor,
      }),
    })

    setEditingCommentId(null)
    setEditingCommentText('')
    setEditingCommentAuthor('')

    fetchCommentsForTask(taskId)
  }

  const handleDeleteComment = async (commentId, taskId) => {
    if (!window.confirm('Delete this comment?')) return

    await fetch(`/api/comments/${commentId}`, { method: 'DELETE' })

    fetchCommentsForTask(taskId)
  }

  // ---------- UI COMPONENT ----------
  const cardStyle = {
    background: '#ffffff',
    padding: '1.25rem',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
    marginBottom: '1.5rem',
  }

  const button = {
    padding: '6px 12px',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    background: '#4F46E5',
    color: 'white',
    fontSize: '0.9rem',
  }

  const dangerButton = {
    ...button,
    background: '#DC2626',
  }

  const outlineButton = {
    ...button,
    background: '#E5E7EB',
    color: '#111827',
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '1.5rem' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '1rem', textAlign: 'center' }}>
        Task Manager
      </h1>

      {error && (
        <div style={{ color: 'red', marginBottom: '1rem', textAlign: 'center' }}>
          {error}
        </div>
      )}

      {/* Create Task */}
      <div style={cardStyle}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>Create Task</h2>

        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{
            width: '100%',
            padding: '10px',
            borderRadius: '8px',
            border: '1px solid #D1D5DB',
            marginBottom: '0.75rem',
          }}
        />

        <textarea
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{
            width: '100%',
            padding: '10px',
            borderRadius: '8px',
            border: '1px solid #D1D5DB',
            marginBottom: '0.75rem',
          }}
        />

        <button style={button} onClick={handleCreateTask}>Add Task</button>
      </div>

      {/* Tasks */}
      <h2 style={{ fontSize: '1.4rem', fontWeight: 600, margin: '1rem 0' }}>All Tasks</h2>

      {loading ? (
        <p>Loading...</p>
      ) : tasks.length === 0 ? (
        <p>No tasks added yet.</p>
      ) : (
        tasks.map((task) => {
          const comments = taskComments[task.id] || []

          return (
            <div key={task.id} style={cardStyle}>
              {/* Editing Task */}
              {editingTaskId === task.id ? (
                <>
                  <input
                    type="text"
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '8px',
                      border: '1px solid #D1D5DB',
                      marginBottom: '0.5rem',
                    }}
                  />

                  <textarea
                    value={editingDescription}
                    onChange={(e) => setEditingDescription(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '8px',
                      border: '1px solid #D1D5DB',
                      marginBottom: '0.5rem',
                    }}
                  />

                  <button style={{ ...button, marginRight: '0.5rem' }} onClick={() => handleUpdateTask(task.id)}>
                    Save
                  </button>
                  <button style={outlineButton} onClick={() => setEditingTaskId(null)}>
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>{task.title}</h3>
                  <p style={{ color: '#4B5563', marginBottom: '0.75rem' }}>{task.description}</p>

                  <button
                    style={{ ...outlineButton, marginRight: '0.5rem' }}
                    onClick={() => startEditTask(task)}
                  >
                    Edit
                  </button>

                  <button style={dangerButton} onClick={() => handleDeleteTask(task.id)}>
                    Delete
                  </button>
                </>
              )}

              {/* Comments Section */}
              <div style={{ marginTop: '1.25rem' }}>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Comments</h4>

                {comments.length === 0 ? (
                  <p style={{ fontSize: '0.9rem', color: '#6B7280' }}>No comments yet.</p>
                ) : (
                  comments.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        background: '#F9FAFB',
                        padding: '10px',
                        borderRadius: '8px',
                        marginBottom: '0.5rem',
                      }}
                    >
                      {editingCommentId === c.id ? (
                        <>
                          <input
                            type="text"
                            value={editingCommentText}
                            onChange={(e) => setEditingCommentText(e.target.value)}
                            style={{
                              width: '100%',
                              padding: '8px',
                              borderRadius: '6px',
                              border: '1px solid #D1D5DB',
                              marginBottom: '0.5rem',
                            }}
                          />

                          <input
                            type="text"
                            value={editingCommentAuthor}
                            onChange={(e) => setEditingCommentAuthor(e.target.value)}
                            style={{
                              width: '100%',
                              padding: '8px',
                              borderRadius: '6px',
                              border: '1px solid #D1D5DB',
                              marginBottom: '0.5rem',
                            }}
                          />

                          <button
                            style={{ ...button, marginRight: '0.5rem' }}
                            onClick={() => handleUpdateComment(c.id, task.id)}
                          >
                            Save
                          </button>
                          <button style={outlineButton} onClick={() => setEditingCommentId(null)}>
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <strong>{c.author || 'Anonymous'}</strong>: {c.text}
                          <div style={{ marginTop: '0.5rem' }}>
                            <button
                              style={{ ...outlineButton, marginRight: '0.5rem' }}
                              onClick={() => startEditComment(c)}
                            >
                              Edit
                            </button>
                            <button
                              style={dangerButton}
                              onClick={() => handleDeleteComment(c.id, task.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))
                )}

                {/* Add Comment */}
                <h4 style={{ marginTop: '1rem', fontSize: '1rem', fontWeight: 600 }}>Add Comment</h4>

                <input
                  type="text"
                  placeholder="Comment text"
                  value={commentText[task.id] || ''}
                  onChange={(e) =>
                    setCommentText((prev) => ({ ...prev, [task.id]: e.target.value }))
                  }
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1px solid #D1D5DB',
                    marginBottom: '0.5rem',
                  }}
                />

                <input
                  type="text"
                  placeholder="Author (optional)"
                  value={commentAuthor[task.id] || ''}
                  onChange={(e) =>
                    setCommentAuthor((prev) => ({ ...prev, [task.id]: e.target.value }))
                  }
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1px solid #D1D5DB',
                    marginBottom: '0.5rem',
                  }}
                />

                <button style={button} onClick={() => handleCreateComment(task.id)}>
                  Add Comment
                </button>
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}

export default App
