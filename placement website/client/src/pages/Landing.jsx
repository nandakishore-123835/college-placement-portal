import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div className="landing">
      <section className="hero">
        <div className="hero-bg">
          <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1920&q=80" alt="Team collaboration" />
          <div className="hero-overlay" />
        </div>
        <div className="container hero-content">
          <h1>Placement Portal</h1>
          <p className="hero-sub">Connect students with opportunities. Streamline recruitment. One platform for your college placement.</p>
          <div className="hero-cta">
            <Link to="/register" className="btn btn-primary btn-lg">Get Started</Link>
            <Link to="/jobs" className="btn btn-secondary btn-lg">Browse Jobs</Link>
          </div>
        </div>
      </section>

      <section className="roles-section">
        <div className="container">
          <h2>Built for Everyone</h2>
          <p className="section-sub">One platform, three user roles</p>
          <div className="roles-grid">
            <div className="role-card card">
              <div className="role-icon">
                <img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=400&q=80" alt="Students" />
              </div>
              <h3>🎓 Students</h3>
              <p>Register, build your profile, apply for jobs, and track your applications—all in one place.</p>
              <Link to="/register" className="btn btn-secondary">Join as Student</Link>
            </div>
            <div className="role-card card">
              <div className="role-icon">
                <img src="https://images.unsplash.com/photo-1556761175-b413da4baf72?w=400&q=80" alt="Recruiters" />
              </div>
              <h3>🏢 Recruiters</h3>
              <p>Post jobs, set eligibility, shortlist candidates, and schedule interviews with ease.</p>
              <Link to="/register" className="btn btn-secondary">Join as Recruiter</Link>
            </div>
            <div className="role-card card">
              <div className="role-icon">
                <img src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=80" alt="Admin" />
              </div>
              <h3>🧑‍💼 Placement Admin</h3>
              <p>Verify users, manage job postings, monitor applications, and publish results.</p>
              <Link to="/login" className="btn btn-secondary">Admin Login</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="flow-section">
        <div className="container">
          <h2>How It Works</h2>
          <div className="flow-steps">
            <div className="flow-step">
              <span className="step-num">1</span>
              <h4>Register</h4>
              <p>Students & recruiters sign up</p>
            </div>
            <div className="flow-arrow">→</div>
            <div className="flow-step">
              <span className="step-num">2</span>
              <h4>Verify</h4>
              <p>Admin approves accounts</p>
            </div>
            <div className="flow-arrow">→</div>
            <div className="flow-step">
              <span className="step-num">3</span>
              <h4>Post & Apply</h4>
              <p>Jobs posted, students apply</p>
            </div>
            <div className="flow-arrow">→</div>
            <div className="flow-step">
              <span className="step-num">4</span>
              <h4>Results</h4>
              <p>Shortlist, interview, select</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <h2>Ready to Get Started?</h2>
          <p>Create your account and connect with opportunities today.</p>
          <Link to="/register" className="btn btn-primary btn-lg">Register Now</Link>
        </div>
      </section>
    </div>
  );
}
