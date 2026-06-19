import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [role, setRole] = useState('student');
  const [form, setForm] = useState({
    email: '', password: '', name: '', phone: '',
    department: '', cgpa: '', skills: '', graduationYear: '',
    companyName: '', designation: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { email: form.email, password: form.password, role };
      if (role === 'student') {
        payload.name = form.name;
        payload.phone = form.phone;
        payload.department = form.department;
        payload.cgpa = form.cgpa ? parseFloat(form.cgpa) : undefined;
        payload.skills = form.skills ? form.skills.split(',').map(s => s.trim()) : [];
        payload.graduationYear = form.graduationYear || undefined;
      } else if (role === 'recruiter') {
        payload.name = form.name;
        payload.companyName = form.companyName;
        payload.phone = form.phone;
        payload.designation = form.designation;
      }
      await register(payload);
      navigate(role === 'student' ? '/dashboard' : '/recruiter');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-image">
        <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&q=80" alt="Register" />
      </div>
      <div className="auth-form-container auth-form-wide">
        <h1>Create Account</h1>
        <p className="auth-sub">Join the Placement Portal</p>

        <div className="role-tabs">
          <button type="button" className={role === 'student' ? 'active' : ''} onClick={() => setRole('student')}>Student</button>
          <button type="button" className={role === 'recruiter' ? 'active' : ''} onClick={() => setRole('recruiter')}>Recruiter</button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="error-msg">{error}</div>}
          <div className="form-row">
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} required minLength={6} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input type="tel" name="phone" value={form.phone} onChange={handleChange} />
            </div>
          </div>
          {role === 'student' && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label>Department</label>
                  <input type="text" name="department" value={form.department} onChange={handleChange} placeholder="CSE, ECE, etc." />
                </div>
                <div className="form-group">
                  <label>CGPA</label>
                  <input type="number" name="cgpa" step="0.01" min="0" max="10" value={form.cgpa} onChange={handleChange} placeholder="e.g. 8.5" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Skills (comma-separated)</label>
                  <input type="text" name="skills" value={form.skills} onChange={handleChange} placeholder="Java, Python, React" />
                </div>
                <div className="form-group">
                  <label>Graduation Year</label>
                  <input type="number" name="graduationYear" value={form.graduationYear} onChange={handleChange} placeholder="2025" />
                </div>
              </div>
            </>
          )}
          {role === 'recruiter' && (
            <div className="form-row">
              <div className="form-group">
                <label>Company Name</label>
                <input type="text" name="companyName" value={form.companyName} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Designation</label>
                <input type="text" name="designation" value={form.designation} onChange={handleChange} placeholder="HR Manager, etc." />
              </div>
            </div>
          )}
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
