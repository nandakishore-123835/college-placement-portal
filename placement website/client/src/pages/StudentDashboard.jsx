import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(user?.studentProfile || {});
  const [applications, setApplications] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    axios.get('/api/applications/my').then(({ data }) => setApplications(data)).catch(console.error);
  }, []);

  useEffect(() => {
    const p = user?.studentProfile || {};
    setProfile(p);
    setForm({
      name: p.name || '', phone: p.phone || '', department: p.department || '',
      cgpa: p.cgpa || '', skills: Array.isArray(p.skills) ? p.skills.join(', ') : (p.skills || ''),
      graduationYear: p.graduationYear || ''
    });
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      const { resumeFile, ...profileFields } = form;
      Object.keys(profileFields).forEach((k) => fd.append(k, profileFields[k] ?? ''));
      if (resumeFile?.[0]) fd.append('resume', resumeFile[0]);
      const { data } = await axios.put('/api/users/profile', fd);
      setProfile(data.studentProfile);
      setEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Student Dashboard</h1>
            <p>Welcome back, {profile.name || user?.email}</p>
            {!user?.isVerified && <span className="badge badge-warning">Pending verification</span>}
          </div>
          <Link to="/jobs" className="btn btn-primary">Browse Jobs</Link>
        </div>

        <div className="dashboard-grid">
          <div className="card profile-card">
            <div className="profile-header">
              <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&q=80" alt="Profile" />
              <h2>Profile</h2>
            </div>
            {editing ? (
              <form onSubmit={handleSave} className="profile-form">
                <div className="form-group">
                  <label>Name</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Department</label>
                  <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>CGPA</label>
                  <input type="number" step="0.01" value={form.cgpa} onChange={(e) => setForm({ ...form, cgpa: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Skills (comma-separated)</label>
                  <input value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Graduation Year</label>
                  <input value={form.graduationYear} onChange={(e) => setForm({ ...form, graduationYear: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Resume (PDF)</label>
                  <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setForm({ ...form, resumeFile: e.target.files })} />
                  {profile.resume && <p className="text-muted small">Current: <a href={profile.resume} target="_blank" rel="noopener noreferrer">View resume</a></p>}
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
                </div>
              </form>
            ) : (
              <>
                <div className="profile-info">
                  <p><strong>Name:</strong> {profile.name || '—'}</p>
                  <p><strong>Department:</strong> {profile.department || '—'}</p>
                  <p><strong>CGPA:</strong> {profile.cgpa ?? '—'}</p>
                  <p><strong>Skills:</strong> {profile.skills?.join(', ') || '—'}</p>
                  <p><strong>Graduation:</strong> {profile.graduationYear || '—'}</p>
                  <p><strong>Resume:</strong> {profile.resume ? <a href={profile.resume} target="_blank" rel="noopener noreferrer">View / Download</a> : '—'}</p>
                </div>
                <button onClick={() => setEditing(true)} className="btn btn-secondary">Edit Profile</button>
              </>
            )}
          </div>

          <div className="card applications-card">
            <h2>My Applications</h2>
            {applications.length === 0 ? (
              <p className="empty-text">No applications yet. <Link to="/jobs">Browse jobs</Link> to apply.</p>
            ) : (
              <div className="applications-list">
                {applications.map((app) => (
                  <div key={app.id} className="application-item">
                    <div>
                      <Link to={`/jobs/${app.job?.id}`} className="app-job-title">{app.job?.title}</Link>
                      <span className="app-company">{app.job?.companyName}</span>
                    </div>
                    <span className={`badge badge-${app.status}`}>{app.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
