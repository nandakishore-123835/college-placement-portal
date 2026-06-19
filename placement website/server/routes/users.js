import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { Op } from 'sequelize';
import { Job, Application, User } from '../models/index.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads')),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});
const upload = multer({ storage });

const router = express.Router();

router.put('/profile', authenticate, upload.single('resume'), async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (user.role === 'student' && req.body) {
      const { name, phone, department, cgpa, skills, graduationYear } = req.body;
      const profile = user.studentProfile || {};
      user.studentProfile = {
        ...profile,
        name: name ?? profile.name,
        phone: phone ?? profile.phone,
        department: department ?? profile.department,
        cgpa: cgpa !== undefined && cgpa !== '' ? parseFloat(cgpa) : profile.cgpa,
        skills: skills
          ? (Array.isArray(skills) ? skills : String(skills).split(',').map((s) => s.trim()).filter(Boolean))
          : profile.skills,
        graduationYear: graduationYear ?? profile.graduationYear,
        resume: req.file ? '/uploads/' + req.file.filename : profile.resume,
      };
    }
    if (user.role === 'recruiter' && req.body) {
      const { name, companyName, phone, designation } = req.body;
      const profile = user.recruiterProfile || {};
      user.recruiterProfile = {
        ...profile,
        name: name ?? profile.name,
        companyName: companyName ?? profile.companyName,
        phone: phone ?? profile.phone,
        designation: designation ?? profile.designation,
      };
    }
    await user.save();
    res.json(user.toJSON());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/pending', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const users = await User.findAll({
      where: { isVerified: false, role: { [Op.in]: ['student', 'recruiter'] } },
      attributes: { exclude: ['password'] },
    });
    res.json(users.map((u) => u.toJSON()));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id/verify', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    await user.update({ isVerified: true });
    res.json(user.toJSON());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/stats', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const [students, recruiters, jobs, applications] = await Promise.all([
      User.count({ where: { role: 'student' } }),
      User.count({ where: { role: 'recruiter' } }),
      Job.count(),
      Application.count(),
    ]);
    res.json({ students, recruiters, jobs, applications });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
