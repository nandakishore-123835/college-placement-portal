import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ students: 0, recruiters: 0, jobs: 0, applications: 0 });
  const [pending, setPending] = useState([]);
  const [allJobs, setAllJobs] = useState([]);
  const [results, setResults] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');

  const loadData = () => {
    Promise.all([
      axios.get('/api/users/stats'),
      axios.get('/api/users/pending'),
      axios.get('/api/jobs?all=true'),
      axios.get('/api/applications/selected'),
    ])
      .then(([s, p, j, r]) => {
        setStats(s.data);
        setPending(p.data);
        setAllJobs(j.data);
        setResults(r.data);
        setNotifications([
          { id: 1, text: 'System ready. Verify new users and monitor placements.', time: new Date().toISOString(), type: 'info' },
          ...(p.data.length > 0 ? [{ id: 2, text: `${p.data.length} account(s) awaiting verification.`, time: new Date().toISOString(), type: 'warning' }] : []),
        ]);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const verifyUser = async (id) => {
    try {
      await axios.put(`/api/users/${id}/verify`);
      setPending((prev) => prev.filter((u) => u.id !== id));
      setNotifications((n) => [{ id: Date.now(), text: 'User verified successfully.', time: new Date().toISOString(), type: 'success' }, ...n]);
      const { data } = await axios.get('/api/users/stats');
      setStats(data);
    } catch (err) {
      console.error(err);
    }
  };

  const deleteJob = async (id) => {
    if (!window.confirm('Delete this job posting?')) return;
    try {
      await axios.delete(`/api/jobs/${id}`);
      setAllJobs((prev) => prev.filter((j) => j.id !== id));
      setStats((s) => ({ ...s, jobs: s.jobs - 1 }));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleJobActive = async (job) => {
    try {
      await axios.put(`/api/jobs/${job.id}`, { ...job, isActive: !job.isActive });
      setAllJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, isActive: !j.isActive } : j)));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="page dashboard-page admin-dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>Admin Dashboard</h1>
          <p>Placement officer control panel</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card card">
            <img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=200&q=80" alt="Students" />
            <div>
              <h3>{stats.students}</h3>
              <p>Students</p>
            </div>
          </div>
          <div className="stat-card card">
            <img src="https://images.unsplash.com/photo-1556761175-b413da4baf72?w=200&q=80" alt="Recruiters" />
            <div>
              <h3>{stats.recruiters}</h3>
              <p>Recruiters</p>
            </div>
          </div>
          <div className="stat-card card">
            <img src="https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=200&q=80" alt="Jobs" />
            <div>
              <h3>{stats.jobs}</h3>
              <p>Jobs</p>
            </div>
          </div>
          <div className="stat-card card">
            <img src="https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=200&q=80" alt="Applications" />
            <div>
              <h3>{stats.applications}</h3>
              <p>Applications</p>
            </div>
          </div>
        </div>

        <div className="admin-tabs">
          <button className={activeTab === 'pending' ? 'active' : ''} onClick={() => setActiveTab('pending')}>Pending</button>
          <button className={activeTab === 'jobs' ? 'active' : ''} onClick={() => setActiveTab('jobs')}>Manage Jobs</button>
          <button className={activeTab === 'results' ? 'active' : ''} onClick={() => setActiveTab('results')}>Results</button>
          <button className={activeTab === 'notifications' ? 'active' : ''} onClick={() => setActiveTab('notifications')}>Notifications</button>
        </div>

        {activeTab === 'pending' && (
          <div className="card pending-card">
            <h2>Pending Verifications</h2>
            {pending.length === 0 ? (
              <p className="empty-text">No pending verifications</p>
            ) : (
              <div className="pending-list">
                {pending.map((u) => (
                  <div key={u.id} className="pending-item">
                    <div>
                      <strong>{u.studentProfile?.name || u.recruiterProfile?.name || u.email}</strong>
                      <span className="role-badge">{u.role}</span>
                      <p>{u.email}</p>
                      {u.recruiterProfile?.companyName && <p>Company: {u.recruiterProfile.companyName}</p>}
                    </div>
                    <button onClick={() => verifyUser(u.id)} className="btn btn-primary">Verify</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'jobs' && (
          <div className="card">
            <h2>Manage Job Postings</h2>
            {allJobs.length === 0 ? (
              <p className="empty-text">No jobs in the system</p>
            ) : (
              <div className="admin-jobs-list">
                {allJobs.map((job) => (
                  <div key={job.id} className="admin-job-item">
                    <div>
                      <strong>{job.title}</strong> — {job.companyName}
                      <span className={`badge ${job.isActive ? 'badge-applied' : 'badge-rejected'}`}>{job.isActive ? 'Active' : 'Inactive'}</span>
                    </div>
                    <div className="admin-job-actions">
                      <button type="button" className="btn btn-sm btn-secondary" onClick={() => toggleJobActive(job)}>
                        {job.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => deleteJob(job.id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'results' && (
          <div className="card">
            <h2>Selection Results (Published)</h2>
            <p className="section-desc">Students who have been selected by recruiters. This is the published placement result.</p>
            {results.length === 0 ? (
              <p className="empty-text">No selections yet. Recruiters shortlist and select candidates from applications.</p>
            ) : (
              <div className="results-table-wrap">
                <table className="results-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Company / Job</th>
                      <th>Interview Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((app) => (
                      <tr key={app.id}>
                        <td>
                          <strong>{app.student?.studentProfile?.name || app.student?.email}</strong>
                          <br />
                          <span className="text-muted small">{app.student?.studentProfile?.department} • CGPA {app.student?.studentProfile?.cgpa}</span>
                        </td>
                        <td>{app.job?.companyName} — {app.job?.title}</td>
                        <td>{app.interviewDate ? new Date(app.interviewDate).toLocaleString() : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="card">
            <h2>Notifications</h2>
            <p className="section-desc">System and placement updates. Verify users and monitor applications to keep the portal running smoothly.</p>
            {notifications.length === 0 ? (
              <p className="empty-text">No notifications</p>
            ) : (
              <ul className="notifications-list">
                {notifications.map((n) => (
                  <li key={n.id} className={`notification-item notification-${n.type}`}>
                    <span>{n.text}</span>
                    <span className="notification-time">{new Date(n.time).toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
