import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ErrorBanner from '../../components/ErrorBanner';

type Question = {
  _id: string;
  originalIndex: number;
  question: string;
  options: string[];
};

type Quiz = {
  _id: string;
  title: string;
  questions: Question[];
};

export default function QuizScreen() {
  const { id, moduleNumber, retryIndices } = useLocalSearchParams();
  const { token } = useAuth();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    loadQuiz();
  }, [id, moduleNumber, retryIndices]);

  const loadQuiz = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await api.getQuiz(
        id as string,
        moduleNumber as string,
        retryIndices as string
      );

      if (data.success) {
        setQuiz(data.quiz);
        setCurrentQuestion(0);
        setAnswers(new Array(data.quiz.questions.length).fill(-1));
      } else {
        setLoadError(data.message || 'Unable to load quiz questions.');
      }
    } catch (error) {
      console.error('Load quiz error:', error);
      setLoadError('Unable to reach server. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const selectAnswer = (answerIndex: number) => {
    const updatedAnswers = [...answers];
    updatedAnswers[currentQuestion] = answerIndex;
    setAnswers(updatedAnswers);
  };

  const nextQuestion = () => {
    if (!quiz) return;
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const previousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const submitQuiz = async () => {
    if (!quiz || !token) return;

    const unanswered = answers.some((answer) => answer === -1);
    if (unanswered) {
      alert('Please select an answer for every question.');
      return;
    }

    try {
      setSubmitting(true);
      const parsedIndices = retryIndices
        ? String(retryIndices)
            .split(',')
            .map((n) => Number(n.trim()))
            .filter((n) => !Number.isNaN(n))
        : undefined;

      const data = await api.submitQuiz(
        quiz._id,
        answers,
        token,
        moduleNumber ? Number(moduleNumber) : 1,
        parsedIndices
      );

      if (!data.success) {
        alert(data.message);
        return;
      }

      router.replace({
        pathname: '/quiz/result',
        params: {
          result: JSON.stringify(data.result),
          quizId: quiz._id,
          moduleNumber: String(moduleNumber || 1),
        },
      });
    } catch (error) {
      console.error('Submit quiz error:', error);
      alert('Unable to submit quiz.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
        <Text>Loading module questions...</Text>
      </View>
    );
  }

  if (loadError || !quiz || quiz.questions.length === 0) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ErrorBanner
          message={loadError || 'Quiz questions not found.'}
          onRetry={loadQuiz}
        />
      </View>
    );
  }

  const question = quiz.questions[currentQuestion];
  const isRetryMode = Boolean(retryIndices);

  return (
    <ScrollView style={styles.container}>
      {isRetryMode && (
        <View style={styles.retryBanner}>
          <Text style={styles.retryBannerText}>
            🎯 Targeted Retry Mode: Testing ONLY the question(s) you missed!
          </Text>
        </View>
      )}

      <Text style={styles.title}>{quiz.title}</Text>

      <Text style={styles.progress}>
        Question {currentQuestion + 1} of {quiz.questions.length}
      </Text>

      <View style={styles.card}>
        <Text style={styles.question}>{question.question}</Text>

        {question.options.map((option, index) => {
          const selected = answers[currentQuestion] === index;

          return (
            <Pressable
              key={index}
              style={[styles.option, selected && styles.selectedOption]}
              onPress={() => selectAnswer(index)}
            >
              <Text
                style={[
                  styles.optionText,
                  selected && styles.selectedOptionText,
                ]}
              >
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.navigation}>
        {currentQuestion > 0 && (
          <Pressable style={styles.secondaryButton} onPress={previousQuestion}>
            <Text style={styles.secondaryText}>Previous</Text>
          </Pressable>
        )}

        {currentQuestion < quiz.questions.length - 1 ? (
          <Pressable style={styles.button} onPress={nextQuestion}>
            <Text style={styles.buttonText}>Next</Text>
          </Pressable>
        ) : (
          <Pressable
            style={styles.button}
            onPress={submitQuiz}
            disabled={submitting}
          >
            <Text style={styles.buttonText}>
              {submitting ? 'Checking Answers...' : 'Submit Answers'}
            </Text>
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb', padding: 20 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10 },
  retryBanner: {
    backgroundColor: '#fef3c7',
    borderWidth: 1,
    borderColor: '#f59e0b',
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
  },
  retryBannerText: {
    color: '#b45309',
    fontWeight: 'bold',
    fontSize: 13,
    textAlign: 'center',
  },
  title: { fontSize: 22, fontWeight: 'bold', marginTop: 14, color: '#0f172a' },
  progress: { color: '#64748b', marginTop: 6, fontWeight: '600' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginTop: 16,
  },
  question: {
    fontSize: 18,
    fontWeight: 'bold',
    lineHeight: 26,
    marginBottom: 18,
    color: '#1e293b',
  },
  option: {
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
  },
  selectedOption: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  optionText: { fontSize: 15, color: '#334155' },
  selectedOptionText: { color: '#2563eb', fontWeight: 'bold' },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 40,
  },
  button: {
    backgroundColor: '#2563eb',
    paddingVertical: 15,
    paddingHorizontal: 28,
    borderRadius: 12,
    marginLeft: 'auto',
  },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  secondaryButton: {
    backgroundColor: '#e5e7eb',
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 12,
  },
  secondaryText: { color: '#333', fontWeight: '600' },
});
