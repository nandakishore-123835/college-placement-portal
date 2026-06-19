import express from 'express';
import { Job, User } from '../models/index.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const onlyActive = req.query.all !== 'true';
    const where = onlyActive ? { isActive: true } : {};
    const jobs = await Job.findAll({
      where,
      include: [{ model: User, as: 'User', attributes: ['id', 'recruiterProfile'] }],
      order: [['createdAt', 'DESC']],
    });
    const list = jobs.map((j) => {
      const jj = j.toJSON();
      jj.postedBy = jj.User;
      delete jj.User;
      return jj;
    });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/my', authenticate, requireRole('recruiter'), async (req, res) => {
  try {
    const jobs = await Job.findAll({
      where: { postedBy: req.user.id },
      order: [['createdAt', 'DESC']],
    });
    res.json(jobs.map((j) => j.toJSON()));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, requireRole('recruiter'), async (req, res) => {
  try {
    const job = await Job.create({ ...req.body, postedBy: req.user.id });
    res.status(201).json(job.toJSON());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id, {
      include: [{ model: User, as: 'User', attributes: ['id', 'recruiterProfile'] }],
    });
    if (!job) return res.status(404).json({ error: 'Job not found' });
    const jj = job.toJSON();
    jj.postedBy = jj.User;
    delete jj.User;
    res.json(jj);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authenticate, requireRole('recruiter', 'admin'), async (req, res) => {
  try {
    const where = req.user.role === 'admin'
      ? { id: req.params.id }
      : { id: req.params.id, postedBy: req.user.id };
    const job = await Job.findOne({ where });
    if (!job) return res.status(404).json({ error: 'Job not found' });
    await job.update(req.body);
    res.json(job.toJSON());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authenticate, requireRole('recruiter', 'admin'), async (req, res) => {
  try {
    const where = req.user.role === 'admin'
      ? { id: req.params.id }
      : { id: req.params.id, postedBy: req.user.id };
    const job = await Job.findOne({ where });
    if (!job) return res.status(404).json({ error: 'Job not found' });
    await job.destroy();
    res.json({ message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
