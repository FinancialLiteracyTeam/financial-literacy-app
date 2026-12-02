const mongoose = require('mongoose');

const moduleQuestionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: { type: [String], required: true },
  correctAnswer: { type: Number, required: true },
  explanation: { type: String, required: true },
});

const learningModuleSchema = new mongoose.Schema({
  moduleNumber: { type: Number, required: true },
  levelTag: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner',
  },
  title: { type: String, required: true },
  content: { type: String, required: true },
  questions: { type: [moduleQuestionSchema], default: [] },
});

const lessonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    icon: { type: String, default: '📚' },
    content: { type: String, required: true },
    category: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
    modules: { type: [learningModuleSchema], default: [] },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Lesson = mongoose.model('Lesson', lessonSchema);
module.exports = Lesson;
