const { useState, useEffect, Fragment } = React;

// --- Mock API with localStorage ---
const api = {
    login: (email, password) => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (email && password) {
                    const name = email.split('@')[0];
                    const user = { email, name: name.charAt(0).toUpperCase() + name.slice(1) };
                    const token = 'fake-jwt-token';
                    localStorage.setItem('authToken', token);
                    localStorage.setItem('user', JSON.stringify(user));
                    if (!localStorage.getItem('tasks')) {
                        localStorage.setItem('tasks', JSON.stringify([
                            { id: 1, title: 'Explore the app', description: 'Check out the different pages.', completed: false, due_date: '' },
                            { id: 2, title: 'Add a new task', description: 'Try creating your own task!', completed: false, due_date: '' },
                        ]));
                    }
                    resolve({ user, token });
                } else {
                    reject(new Error('Please enter a valid email and password.'));
                }
            }, 500);
        });
    },
    logout: () => {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
    },
    getTasks: () => {
        return new Promise((resolve) => {
            setTimeout(() => {
                const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
                resolve(tasks);
            }, 300);
        });
    },
    addTask: (taskData) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
                const newTask = { ...taskData, id: Date.now(), completed: false };
                const updatedTasks = [...tasks, newTask];
                localStorage.setItem('tasks', JSON.stringify(updatedTasks));
                resolve(newTask);
            }, 300);
        });
    },
    updateTask: (taskId, updates) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
                tasks = tasks.map(task => task.id === taskId ? { ...task, ...updates } : task);
                localStorage.setItem('tasks', JSON.stringify(tasks));
                resolve(tasks.find(t => t.id === taskId));
            }, 300);
        });
    },
    deleteTask: (taskId) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
                tasks = tasks.filter(task => task.id !== taskId);
                localStorage.setItem('tasks', JSON.stringify(tasks));
                resolve({ success: true });
            }, 300);
        });
    }
};

// --- UI Components ---
function Spinner() {
    return <div className="spinner-overlay"><div className="spinner"></div></div>;
}

function LoginPage({ onLogin }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('password');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        api.login(email, password)
            .then(onLogin)
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    };

    return (
        <div className="login-container">
            <div className="card">
                <h1>Login</h1>
                {loading && <Spinner />}
                <p>Enter any email and password to continue.</p>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Email</label>
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
                    </div>
                    {error && <p style={{ color: 'var(--danger-color)' }}>{error}</p>}
                    <button type="submit" className="btn" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
            </div>
        </div>
    );
}

function Navbar({ user, onNavigate, onLogout }) {
    return (
        <nav className="navbar">
            <div className="navbar-brand">TodoApp</div>
            <div className="navbar-links">
                <button onClick={() => onNavigate('home')}>Home</button>
                <button onClick={() => onNavigate('add')}>Add Task</button>
                <button onClick={() => onNavigate('incomplete')}>Incomplete</button>
                <button onClick={() => onNavigate('completed')}>Completed</button>
                <button onClick={() => onNavigate('settings')}>Settings</button>
            </div>
            <div>
                <span>{user.name}</span>
                <button onClick={onLogout} style={{ marginLeft: '1rem' }} className="btn btn-secondary">Logout</button>
            </div>
        </nav>
    );
}

function TaskForm({ onSubmit, onCancel, initialData = {} }) {
    const [title, setTitle] = useState(initialData.title || '');
    const [description, setDescription] = useState(initialData.description || '');
    const [dueDate, setDueDate] = useState(initialData.due_date || '');
    const isEditing = !!initialData.id;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ title, description, due_date: dueDate });
    };

    return (
        <div className="card">
            <h2>{isEditing ? 'Edit Task' : 'Add New Task'}</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Title</label>
                    <input value={title} onChange={e => setTitle(e.target.value)} required />
                </div>
                <div className="form-group">
                    <label>Description</label>
                    <textarea value={description} onChange={e => setDescription(e.target.value)} rows="3"></textarea>
                </div>
                <div className="form-group">
                    <label>Due Date</label>
                    <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
                </div>
                <button type="submit" className="btn">{isEditing ? 'Update Task' : 'Add Task'}</button>
                <button type="button" className="btn btn-secondary" onClick={onCancel} style={{ marginLeft: '1rem' }}>Cancel</button>
            </form>
        </div>
    );
}

function TaskList({ title, tasks, onToggleComplete, onEdit, onDelete }) {
    if (tasks.length === 0) {
        return (
            <div className="card">
                <h2>{title}</h2>
                <p style={{ textAlign: 'center', color: '#888', padding: '2rem 0' }}>No tasks to show here.</p>
            </div>
        );
    }
    return (
        <div className="card">
            <h2>{title}</h2>
            <ul className="task-list">
                {tasks.map(task => (
                    <li key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                        <input type="checkbox" className="task-checkbox" checked={task.completed}
                            onChange={() => onToggleComplete(task.id, !task.completed)} />
                        <div className="task-details">
                            <h3>{task.title}</h3>
                            {task.description && <p>{task.description}</p>}
                            {task.due_date && <p><small>Due: {task.due_date}</small></p>}
                        </div>
                        <div className="task-actions">
                            <button className="btn btn-secondary" onClick={() => onEdit(task)}>Edit</button>
                            <button className="btn btn-danger" onClick={() => onDelete(task)}>Delete</button>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function DeleteModal({ task, onConfirm, onCancel }) {
    if (!task) return null;
    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>Confirm Deletion</h2>
                <p>Are you sure you want to delete the task: <strong>"{task.title}"</strong>?</p>
                <div className="modal-actions">
                    <button className="btn btn-danger" onClick={() => onConfirm(task.id)}>Yes, Delete</button>
                    <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
                </div>
            </div>
        </div>
    );
}

function SettingsPage({ user }) {
    return (
        <div className="card">
            <h2>Settings</h2>
            <p><strong>User:</strong> {user.name}</p>
            <p><strong>Email:</strong> {user.email}</p>
            <p>This is a placeholder for future application settings.</p>
        </div>
    );
}

function App() {
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
    const [tasks, setTasks] = useState([]);
    const [page, setPage] = useState('home');
    const [currentTask, setCurrentTask] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            setLoading(true);
            api.getTasks()
                .then(setTasks)
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [user]);

    const handleLogin = ({ user }) => {
        setUser(user);
        setPage('home');
    };

    const handleLogout = () => {
        api.logout();
        setUser(null);
        setTasks([]);
    };

    const handleNavigate = (newPage) => {
        setCurrentTask(null);
        setPage(newPage);
    };

    const refreshTasks = () => api.getTasks().then(setTasks);

    const handleAddTask = (taskData) => {
        api.addTask(taskData).then(() => {
            refreshTasks();
            setPage('incomplete');
        });
    };

    const handleUpdateTask = (taskData) => {
        api.updateTask(currentTask.id, taskData).then(() => {
            refreshTasks();
            setPage('incomplete');
            setCurrentTask(null);
        });
    };

    const handleToggleComplete = (taskId, completed) => {
        api.updateTask(taskId, { completed }).then(refreshTasks);
    };

    const handleDelete = (taskId) => {
        api.deleteTask(taskId).then(() => {
            refreshTasks();
            setCurrentTask(null);
        });
    };

    if (loading && !user) {
        return <div>Loading...</div>;
    }

    if (!user) {
        return <LoginPage onLogin={handleLogin} />;
    }

    const renderPage = () => {
        switch (page) {
            case 'add':
                return <TaskForm onSubmit={handleAddTask} onCancel={() => setPage('home')} />;
            case 'edit':
                return <TaskForm onSubmit={handleUpdateTask} onCancel={() => setPage('incomplete')} initialData={currentTask} />;
            case 'incomplete':
                return <TaskList
                    title="Incomplete Tasks"
                    tasks={tasks.filter(t => !t.completed)}
                    onToggleComplete={handleToggleComplete}
                    onEdit={(task) => { setCurrentTask(task); setPage('edit'); }}
                    onDelete={(task) => setCurrentTask(task)}
                />;
            case 'completed':
                return <TaskList
                    title="Completed Tasks"
                    tasks={tasks.filter(t => t.completed)}
                    onToggleComplete={handleToggleComplete}
                    onEdit={(task) => { setCurrentTask(task); setPage('edit'); }}
                    onDelete={(task) => setCurrentTask(task)}
                />;
            case 'settings':
                return <SettingsPage user={user} />;
            case 'home':
            default:
                return (
                    <div className="card">
                        <h2>Welcome back, {user.name}!</h2>
                        <p>You have {tasks.filter(t => !t.completed).length} incomplete tasks.</p>
                        <button className="btn" onClick={() => handleNavigate('add')}>Add a New Task</button>
                    </div>
                );
        }
    };

    return (
        <Fragment>
            <Navbar user={user} onNavigate={handleNavigate} onLogout={handleLogout} />
            <main>
                {loading ? <Spinner /> : renderPage()}
            </main>
            <DeleteModal 
                task={currentTask} 
                onConfirm={handleDelete} 
                onCancel={() => setCurrentTask(null)} 
            />
        </Fragment>
    );
}

ReactDOM.render(<App />, document.getElementById('root'));
