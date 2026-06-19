import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get(`/api/jobs/${id}`).then(({ data }) => setJob(data)).catch(() => setJob(null)).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (user?.role === 'student' && id) {
      axios.get('/api/applications/my').then(({ data }) => {
        setAlreadyApplied(data.some((a) => String(a.job?.id) === String(id)));
      }).catch(() => {});
    }
  }, [user, id]);

  const handleApply = async () => {
    if (!user) return navigate('/login');
    if (user.role !== 'student') return setError('Only students can apply');
    setApplying(true);
    setError('');
    try {
      await axios.post('/api/applications', { jobId: id });
      setJob({ ...job, applied: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!job) return <div className="page"><div className="container"><h2>Job not found</h2><Link to="/jobs">Back to Jobs</Link></div></div>;

  const profile = user?.studentProfile || {};
  const canApply = user?.role === 'student' && user?.isVerified;
  const eligible = !job.minCgpa || (profile.cgpa >= job.minCgpa);

  return (
    <div className="page job-detail-page">
      <div className="container">
        <Link to="/jobs" className="back-link">← Back to Jobs</Link>
        <div className="job-detail card">
          <div className="job-detail-header">
            <img src="https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200&q=80" alt="Company" className="job-company-img" />
            <div>
              <h1>{job.title}</h1>
              <span className="job-company">{job.companyName}</span>
              {job.location && <p className="job-location">📍 {job.location}</p>}
            </div>
          </div>
          <div className="job-detail-body">
            <h3>Description</h3>
            <p>{job.description}</p>
            {job.requiredSkills?.length > 0 && (
              <>
                <h3>Required Skills</h3>
                <div className="job-skills">
                  {job.requiredSkills.map((s, i) => <span key={i} className="skill-tag">{s}</span>)}
                </div>
              </>
            )}
            <div className="job-meta-grid">
              {job.minCgpa > 0 && <div><strong>Min CGPA:</strong> {job.minCgpa}</div>}
              {job.salary && <div><strong>Salary:</strong> {job.salary}</div>}
              {job.deadline && <div><strong>Deadline:</strong> {new Date(job.deadline).toLocaleDateString()}</div>}
            </div>
          </div>
          {user?.role === 'student' && (
            <div className="job-detail-actions">
              {error && <div className="error-msg">{error}</div>}
              {alreadyApplied && <p className="success-msg">You have already applied for this job.</p>}
              {!eligible && <p className="warning-msg">Your CGPA ({profile.cgpa || 'N/A'}) does not meet the minimum ({job.minCgpa})</p>}
              {!user.isVerified && <p className="warning-msg">Your account must be verified by admin to apply</p>}
              <button onClick={handleApply} className="btn btn-primary" disabled={applying || !canApply || !eligible || alreadyApplied}>
                {applying ? 'Applying...' : alreadyApplied ? 'Applied' : 'Apply Now'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
