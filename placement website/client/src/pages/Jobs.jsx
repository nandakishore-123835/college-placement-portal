import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/jobs').then(({ data }) => setJobs(data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="page jobs-page">
      <div className="page-header">
        <h1>Available Jobs</h1>
        <p>Browse and apply for opportunities</p>
      </div>
      <div className="jobs-grid container">
        {jobs.length === 0 ? (
          <div className="empty-state">
            <img src="https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400&q=80" alt="No jobs" />
            <h3>No jobs posted yet</h3>
            <p>Check back later for new opportunities.</p>
          </div>
        ) : (
          jobs.map((job) => (
            <Link to={`/jobs/${job.id}`} key={job.id} className="job-card card">
              <div className="job-card-header">
                <h3>{job.title}</h3>
                <span className="job-company">{job.companyName}</span>
              </div>
              <p className="job-desc">{job.description?.slice(0, 120)}...</p>
              <div className="job-meta">
                {job.minCgpa > 0 && <span>Min CGPA: {job.minCgpa}</span>}
                {job.location && <span>📍 {job.location}</span>}
                {job.salary && <span>💰 {job.salary}</span>}
              </div>
              <div className="job-skills">
                {job.requiredSkills?.slice(0, 3).map((s, i) => <span key={i} className="skill-tag">{s}</span>)}
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
