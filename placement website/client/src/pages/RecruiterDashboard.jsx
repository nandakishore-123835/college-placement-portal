import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '', companyName: user?.recruiterProfile?.companyName || '', description: '',
    location: '', minCgpa: '', requiredSkills: '', salary: '', deadline: ''
  });
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [saving, setSaving] = useState(false);
  const [scheduleModal, setScheduleModal] = useState(null);
  const [interviewDate, setInterviewDate] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    setForm(f => ({ ...f, companyName: user?.recruiterProfile?.companyName || f.companyName }));
  }, [user]);

  const loadJobs = () => {
    axios.get('/api/jobs/my').then(({ data }) => setJobs(data)).catch(console.error);
  };

  const loadApplicants = async (jobId) => {
    setSelectedJob(jobId);
    const { data } = await axios.get(`/api/applications/job/${jobId}`);
    setApplicants(data);
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.post('/api/jobs', {
        ...form,
        minCgpa: form.minCgpa ? parseFloat(form.minCgpa) : 0,
        requiredSkills: form.requiredSkills ? form.requiredSkills.split(',').map(s => s.trim()) : []
      });
      setForm({ title: '', companyName: user?.recruiterProfile?.companyName || '', description: '', location: '', minCgpa: '', requiredSkills: '', salary: '', deadline: '' });
      setShowForm(false);
      loadJobs();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (appId, status, extra = {}) => {
    try {
      await axios.put(`/api/applications/${appId}/status`, { status, ...extra });
      setScheduleModal(null);
      setInterviewDate('');
      setFeedback('');
      if (selectedJob) loadApplicants(selectedJob);
    } catch (err) {
      console.error(err);
    }
  };

  const openShortlistModal = (app) => {
    setScheduleModal(app);
    setInterviewDate(app.interviewDate ? app.interviewDate.slice(0, 16) : '');
    setFeedback(app.feedback || '');
  };

  return (
    <div className="page dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Recruiter Dashboard</h1>
            <p>{user?.recruiterProfile?.companyName || user?.email}</p>
          </div>
          <button onClick={() => setShowForm(true)} className="btn btn-primary">+ Post Job</button>
        </div>

        {showForm && (
          <div className="card modal-card">
            <h2>Post New Job</h2>
            <form onSubmit={handleCreateJob}>
              <div className="form-row">
                <div className="form-group">
                  <label>Job Title</label>
                  <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Company Name</label>
                  <input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Location</label>
                  <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Min CGPA</label>
                  <input type="number" step="0.01" value={form.minCgpa} onChange={(e) => setForm({ ...form, minCgpa: e.target.value })} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Required Skills (comma-separated)</label>
                  <input value={form.requiredSkills} onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })} placeholder="Java, Python, React" />
                </div>
                <div className="form-group">
                  <label>Salary</label>
                  <input value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} placeholder="e.g. 6 LPA" />
                </div>
              </div>
              <div className="form-group">
                <label>Application Deadline</label>
                <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Posting...' : 'Post Job'}</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        <div className="dashboard-grid">
          <div className="card jobs-list-card">
            <h2>My Job Postings</h2>
            {jobs.length === 0 ? (
              <p className="empty-text">No jobs posted. Click "Post Job" to add one.</p>
            ) : (
              <div className="jobs-list">
                {jobs.map((job) => (
                  <div key={job.id} className={`job-list-item ${selectedJob === job.id ? 'active' : ''}`}>
                    <div onClick={() => loadApplicants(job.id)}>
                      <h4>{job.title}</h4>
                      <span>{job.companyName}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card applicants-card">
            <h2>{selectedJob ? 'Applicants' : 'Select a job'}</h2>
            {!selectedJob ? (
              <p className="empty-text">Click a job to view applicants</p>
            ) : applicants.length === 0 ? (
              <p className="empty-text">No applications yet</p>
            ) : (
              <div className="applicants-list">
                {applicants.map((app) => (
                  <div key={app.id} className="applicant-item">
                    <div>
                      <strong>{app.student?.studentProfile?.name || app.student?.email}</strong>
                      <p>CGPA: {app.student?.studentProfile?.cgpa ?? '—'} | {app.student?.studentProfile?.skills?.join(', ') || '—'}</p>
                    </div>
                    <div className="applicant-actions">
                      <span className={`badge badge-${app.status}`}>{app.status}</span>
                      {app.status === 'applied' && (
                        <>
                          <button onClick={() => openShortlistModal(app)} className="btn btn-sm btn-success">Shortlist</button>
                          <button onClick={() => updateStatus(app.id, 'rejected')} className="btn btn-sm btn-danger">Reject</button>
                        </>
                      )}
                      {app.status === 'shortlisted' && (
                        <button onClick={() => updateStatus(app.id, 'selected')} className="btn btn-sm btn-success">Select</button>
                      )}
                      {app.interviewDate && <span className="interview-date">📅 {new Date(app.interviewDate).toLocaleString()}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {scheduleModal && (
          <div className="modal-overlay" onClick={() => setScheduleModal(null)}>
            <div className="card modal-card modal-schedule" onClick={(e) => e.stopPropagation()}>
              <h2>Schedule Interview</h2>
              <p className="modal-sub">Shortlist & set interview for {scheduleModal.student?.studentProfile?.name || scheduleModal.student?.email}</p>
              <div className="form-group">
                <label>Interview Date & Time</label>
                <input type="datetime-local" value={interviewDate} onChange={(e) => setInterviewDate(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Feedback / Notes (optional)</label>
                <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} rows={2} placeholder="e.g. Technical round, 10 AM" />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-primary" onClick={() => updateStatus(scheduleModal.id, 'shortlisted', { interviewDate: interviewDate || undefined, feedback: feedback || undefined })}>
                  Shortlist & Schedule
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setScheduleModal(null)}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
