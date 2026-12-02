const express = require('express');
const Quiz = require('../models/Quiz');
const Lesson = require('../models/Lesson');
const User = require('../models/User');
const Progress = require('../models/Progress');
const QuizAttempt = require('../models/QuizAttempt');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Get quiz for a lesson (or specific module 1, 2, 3)
router.get('/lesson/:lessonId', async (req, res) => {
  try {
    const quiz = await Quiz.findOne({
      lesson: req.params.lessonId,
      isPublished: true,
    });

    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    res.json({ success: true, quiz });
  } catch (error) {
    console.error('Get quiz error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/:quizId', async (req, res) => {
  try {
    const { moduleNumber, questionIndices } = req.query;
    const quiz = await Quiz.findOne({
      _id: req.params.quizId,
      isPublished: true,
    });

    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    const lesson = await Lesson.findById(quiz.lesson);
    let questionsPool = quiz.questions.map((q, idx) => ({
      _id: q._id,
      originalIndex: idx,
      question: q.question,
      options: q.options,
      explanation: q.explanation,
    }));

    let quizTitle = quiz.title;

    // If a specific module (1, 2, or 3) was requested, pull that module's questions
    if (moduleNumber && lesson && Array.isArray(lesson.modules)) {
      const mod = lesson.modules.find(
        (m) => String(m.moduleNumber) === String(moduleNumber)
      );
      if (mod && mod.questions && mod.questions.length > 0) {
        quizTitle = `${mod.title} (${mod.levelTag})`;
        questionsPool = mod.questions.map((q, idx) => ({
          _id: q._id || String(idx),
          originalIndex: idx,
          question: q.question,
          options: q.options,
          explanation: q.explanation,
        }));
      }
    }

    // If retrying ONLY wrong questions, filter to those exact question indices!
    if (questionIndices) {
      const allowed = String(questionIndices)
        .split(',')
        .map((n) => Number(n.trim()))
        .filter((n) => !Number.isNaN(n));
      if (allowed.length > 0) {
        questionsPool = questionsPool.filter((q) =>
          allowed.includes(q.originalIndex)
        );
      }
    }

    res.json({
      success: true,
      quiz: {
        _id: quiz._id,
        lesson: quiz.lesson,
        title: quizTitle,
        questions: questionsPool,
      },
    });
  } catch (error) {
    console.error('Get quiz error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Submit quiz (supports full module quiz OR selective retry of wrong questions)
router.post('/:quizId/submit', authMiddleware, async (req, res) => {
  try {
    const { answers, moduleNumber, questionIndices } = req.body;

    if (!Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: 'Answers must be an array',
      });
    }

    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz || !quiz.isPublished) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    const lesson = await Lesson.findById(quiz.lesson);
    let sourceQuestions = quiz.questions.map((q, idx) => ({
      originalIndex: idx,
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
    }));
    let quizTitle = quiz.title;

    if (moduleNumber && lesson && Array.isArray(lesson.modules)) {
      const mod = lesson.modules.find(
        (m) => String(m.moduleNumber) === String(moduleNumber)
      );
      if (mod && mod.questions && mod.questions.length > 0) {
        quizTitle = `${mod.title} (${mod.levelTag})`;
        sourceQuestions = mod.questions.map((q, idx) => ({
          originalIndex: idx,
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
        }));
      }
    }

    if (Array.isArray(questionIndices) && questionIndices.length > 0) {
      sourceQuestions = sourceQuestions.filter((q) =>
        questionIndices.includes(q.originalIndex)
      );
    }

    let score = 0;
    const breakdown = [];
    const wrongQuestions = [];
    const wrongQuestionIndices = [];

    sourceQuestions.forEach((question, index) => {
      const userAnswerIndex = answers[index];
      const isCorrect = userAnswerIndex === question.correctAnswer;
      if (isCorrect) {
        score++;
      } else {
        wrongQuestionIndices.push(question.originalIndex);
        wrongQuestions.push({
          originalIndex: question.originalIndex,
          question: question.question,
          userAnswer: question.options[userAnswerIndex] || 'Not answered',
          correctAnswer: question.options[question.correctAnswer],
          explanation: question.explanation,
        });
      }

      breakdown.push({
        originalIndex: question.originalIndex,
        question: question.question,
        options: question.options,
        userAnswerIndex,
        correctAnswerIndex: question.correctAnswer,
        userAnswer: question.options[userAnswerIndex] || 'Not answered',
        correctAnswer: question.options[question.correctAnswer],
        isCorrect,
        explanation: question.explanation,
      });
    });

    const totalQuestions = sourceQuestions.length;
    const percentage =
      totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 100;

    const previousAttempts = await QuizAttempt.countDocuments({
      user: req.userId,
      quiz: quiz._id,
    });

    const attemptNumber = previousAttempts + 1;
    const isSelectiveRetry =
      Array.isArray(questionIndices) && questionIndices.length > 0;
    const xpEarned = isSelectiveRetry ? score * 5 : score * 10;

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (xpEarned > 0) {
      user.xp += xpEarned;
      user.level = Math.floor(user.xp / 100) + 1;
      await user.save();
    }

    await QuizAttempt.create({
      user: req.userId,
      quiz: quiz._id,
      score,
      totalQuestions,
      percentage,
      xpEarned,
      attemptNumber,
    });

    const existingProgress = await Progress.findOne({
      user: req.userId,
      lesson: quiz.lesson,
    });

    let progress;
    if (!existingProgress) {
      progress = await Progress.create({
        user: req.userId,
        lesson: quiz.lesson,
        completed: wrongQuestions.length === 0,
        quizScore: score,
        totalQuestions,
        completedAt: new Date(),
      });
    } else {
      if (wrongQuestions.length === 0) {
        existingProgress.completed = true;
        existingProgress.quizScore = existingProgress.totalQuestions || totalQuestions;
      } else if (score > existingProgress.quizScore) {
        existingProgress.quizScore = score;
      }
      existingProgress.completedAt = new Date();
      progress = await existingProgress.save();
    }

    res.json({
      success: true,
      message: isSelectiveRetry
        ? 'Selective retry completed!'
        : 'Module quiz completed!',
      result: {
        quizTitle,
        lessonId: quiz.lesson,
        moduleNumber: moduleNumber || 1,
        score,
        totalQuestions,
        percentage,
        xpEarned,
        totalXP: user.xp,
        level: user.level,
        attemptNumber,
        isSelectiveRetry,
        breakdown,
        wrongQuestions,
        wrongQuestionIndices,
      },
    });
  } catch (error) {
    console.error('Submit quiz error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
