import express from 'express';
import { Application, Job, User } from '../models/index.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, requireRole('student'), async (req, res) => {
  try {
    const jobId = parseInt(req.body.jobId, 10);
    const existing = await Application.findOne({
      where: { jobId, studentId: req.user.id },
    });
    if (existing) return res.status(400).json({ error: 'Already applied' });

    const app = await Application.create({ jobId, studentId: req.user.id });
    const withRelations = await Application.findByPk(app.id, {
      include: [
        { model: Job, as: 'Job' },
        { model: User, as: 'User', attributes: ['id', 'email', 'studentProfile'] },
      ],
    });
    const out = withRelations.toJSON();
    out.job = out.Job;
    out.student = out.User;
    delete out.Job;
    delete out.User;
    res.status(201).json(out);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/my', authenticate, requireRole('student'), async (req, res) => {
  try {
    const apps = await Application.findAll({
      where: { studentId: req.user.id },
      include: [{ model: Job, as: 'Job' }],
      order: [['createdAt', 'DESC']],
    });
    const list = apps.map((a) => {
      const j = a.toJSON();
      j.job = j.Job;
      delete j.Job;
      return j;
    });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/job/:jobId', authenticate, requireRole('recruiter'), async (req, res) => {
  try {
    const job = await Job.findOne({
      where: { id: req.params.jobId, postedBy: req.user.id },
    });
    if (!job) return res.status(404).json({ error: 'Job not found' });

    const apps = await Application.findAll({
      where: { jobId: req.params.jobId },
      include: [{ model: User, as: 'User', attributes: ['id', 'email', 'studentProfile'] }],
    });
    const list = apps.map((a) => {
      const j = a.toJSON();
      j.student = j.User;
      delete j.User;
      return j;
    });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/selected', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const apps = await Application.findAll({
      where: { status: 'selected' },
      include: [
        { model: Job, as: 'Job', attributes: ['id', 'title', 'companyName'] },
        { model: User, as: 'User', attributes: ['id', 'email', 'studentProfile'] },
      ],
      order: [['updatedAt', 'DESC']],
    });
    const list = apps.map((a) => {
      const j = a.toJSON();
      j.job = j.Job;
      j.student = j.User;
      delete j.Job;
      delete j.User;
      return j;
    });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id/status', authenticate, requireRole('recruiter', 'admin'), async (req, res) => {
  try {
    const { status, interviewDate, feedback } = req.body;
    const app = await Application.findByPk(req.params.id, {
      include: [{ model: Job, as: 'Job' }],
    });
    if (!app) return res.status(404).json({ error: 'Application not found' });

    const job = app.toJSON().Job || app.Job;
    if (req.user.role === 'recruiter' && job && job.postedBy !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (status) app.status = status;
    if (interviewDate !== undefined) app.interviewDate = interviewDate ? new Date(interviewDate) : null;
    if (feedback !== undefined) app.feedback = feedback;
    await app.save();
    const out = await Application.findByPk(app.id, {
      include: [
        { model: Job, as: 'Job' },
        { model: User, as: 'User', attributes: ['id', 'email', 'studentProfile'] },
      ],
    });
    const j = out.toJSON();
    j.job = j.Job;
    j.student = j.User;
    delete j.Job;
    delete j.User;
    res.json(j);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
