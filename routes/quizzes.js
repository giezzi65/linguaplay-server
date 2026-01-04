import express from 'express';
import { Quiz, User } from '../models/index.js';

const router = express.Router();

// GET ALL QUIZZES (With filters)
router.get('/', async (req, res) => {
    try {
        const { level, topic, teacherId } = req.query;
        const whereClause = {};
        if (level) whereClause.level = level;
        if (topic) whereClause.topic = topic;
        if (teacherId) whereClause.teacherId = teacherId;

        const quizzes = await Quiz.findAll({
            where: whereClause,
            include: [{ model: User, as: 'creator', attributes: ['id', 'fullName'] }],
            order: [['createdAt', 'DESC']]
        });
        res.json(quizzes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET ALL TEACHERS (for filter)
router.get('/teachers', async (req, res) => {
    try {
        const teachers = await User.findAll({
            attributes: ['id', 'fullName'],
            where: { role: 'teacher' },
            order: [['fullName', 'ASC']]
        });
        res.json(teachers);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// CREATE QUIZ
router.post('/', async (req, res) => {
    try {
        const { title, level, topic, questions, teacherId } = req.body;

        const quiz = await Quiz.create({
            title,
            level,
            topic,
            questions,
            teacherId
        });
        
        res.status(201).json(quiz);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET ONE QUIZ
router.get('/:id', async (req, res) => {
    try {
        const quiz = await Quiz.findByPk(req.params.id);
        if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
        res.json(quiz);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// UPDATE QUIZ
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { title, level, topic, questions } = req.body;
        
        const quiz = await Quiz.findByPk(id);
        if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
        
        await quiz.update({ title, level, topic, questions });
        res.json(quiz);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE QUIZ
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const quiz = await Quiz.findByPk(id);
        
        if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
        
        await quiz.destroy();
        res.json({ message: 'Quiz deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;