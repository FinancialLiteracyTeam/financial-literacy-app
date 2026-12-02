import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ErrorBanner from '../../components/ErrorBanner';

export default function LessonScreen() {
  const { id, mod } = useLocalSearchParams();
  const { token } = useAuth();

  const [lesson, setLesson] = useState<any>(null);
  const [quiz, setQuiz] = useState<any>(null);
  const [selectedModuleIndex, setSelectedModuleIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // AI Coach state
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<any>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [jargonInput, setJargonInput] = useState('');

  useEffect(() => {
    loadLesson();
  }, [id]);

  useEffect(() => {
    if (mod) {
      const parsed = Number(mod) - 1;
      if (parsed >= 0 && parsed <= 2) {
        setSelectedModuleIndex(parsed);
      }
    }
  }, [mod]);

  const loadLesson = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const lessonData = await api.getLesson(id as string);
      if (lessonData.success) {
        setLesson(lessonData.lesson);
      } else {
        setLoadError(lessonData.message || 'Could not load this lesson.');
      }

      const quizData = await api.getQuizByLesson(id as string);
      if (quizData.success) {
        setQuiz(quizData.quiz);
      }
    } catch (error) {
      console.error('Load lesson error:', error);
      setLoadError('Unable to reach server. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const modules =
    lesson?.modules && lesson.modules.length > 0
      ? [...lesson.modules].sort(
          (a: any, b: any) => a.moduleNumber - b.moduleNumber
        )
      : [
          {
            moduleNumber: 1,
            levelTag: 'Beginner',
            title: lesson?.title || 'Module 1',
            content: lesson?.content || '',
            questions: quiz?.questions || [],
          },
        ];

  const activeModule = modules[selectedModuleIndex] || modules[0];

  const askAI = async (mode: 'analogy' | 'jargon') => {
    if (!lesson) return;
    if (!token) {
      setAiError('Please sign in again to use the AI Tutor.');
      return;
    }
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await api.getLessonAIHelp(
        activeModule.title,
        activeModule.content,
        mode,
        jargonInput,
        token
      );
      if (res.success) {
        setAiResponse(res.data);
      } else {
        setAiError(res.message || 'AI Tutor could not respond right now.');
      }
    } catch (error) {
      console.error('AI help error:', error);
      setAiError('Unable to reach AI Tutor. Check backend connection.');
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading learning modules...</Text>
      </View>
    );
  }

  if (loadError || !lesson) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ErrorBanner
          message={loadError || 'Lesson not found.'}
          onRetry={loadLesson}
        />
      </View>
    );
  }

  const levelColor =
    activeModule.levelTag === 'Beginner'
      ? '#16a34a'
      : activeModule.levelTag === 'Intermediate'
      ? '#d97706'
      : '#dc2626';

  return (
    <ScrollView style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.icon}>{lesson.icon}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.category}>{lesson.category}</Text>
          <Text style={styles.title}>{lesson.title}</Text>
        </View>
      </View>

      {/* 3 Progressive Modules Selector (Beginner -> Intermediate -> Advanced) */}
      <Text style={styles.stepHeader}>
        Select Learning Module (Sorted Beginner ➔ Advanced):
      </Text>
      <View style={styles.moduleTabs}>
        {modules.map((m: any, idx: number) => {
          const isActive = idx === selectedModuleIndex;
          return (
            <Pressable
              key={m.moduleNumber || idx}
              style={[styles.moduleTab, isActive && styles.moduleTabActive]}
              onPress={() => {
                setSelectedModuleIndex(idx);
                setAiResponse(null);
              }}
            >
              <Text
                style={[
                  styles.moduleTabNum,
                  isActive && styles.moduleTabTextActive,
                ]}
              >
                Module {m.moduleNumber}
              </Text>
              <Text
                style={[
                  styles.moduleTabLevel,
                  isActive && styles.moduleTabTextActive,
                ]}
              >
                {m.levelTag}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Active Module Content Card */}
      <View style={styles.contentCard}>
        <View
          style={[
            styles.levelBadge,
            { backgroundColor: levelColor + '20', borderColor: levelColor },
          ]}
        >
          <Text style={[styles.levelBadgeText, { color: levelColor }]}>
            {activeModule.levelTag.toUpperCase()} LEVEL
          </Text>
        </View>

        <Text style={styles.contentTitle}>{activeModule.title}</Text>
        <Text style={styles.content}>{activeModule.content}</Text>
      </View>

      {/* Module Quiz Trigger right after Learning Content */}
      {quiz && (
        <View style={styles.quizCard}>
          <Text style={styles.quizTitle}>
            🎯 Test Module {activeModule.moduleNumber} ({activeModule.levelTag})
          </Text>
          <Text style={styles.quizInfo}>
            {activeModule.questions?.length || 3} targeted MCQs • Instant
            explanation & selective wrong-question retry
          </Text>

          <Pressable
            style={styles.button}
            onPress={() =>
              router.push({
                pathname: '/quiz/[id]',
                params: {
                  id: quiz._id,
                  moduleNumber: String(activeModule.moduleNumber),
                },
              })
            }
          >
            <Text style={styles.buttonText}>
              Start Module {activeModule.moduleNumber} Quiz ➡️
            </Text>
          </Pressable>
        </View>
      )}

      {/* AI Interactive Tutor Box */}
      <View style={styles.aiCard}>
        <Text style={styles.aiHeader}>✨ AI Tutor for Module {activeModule.moduleNumber}</Text>
        <Text style={styles.aiSub}>
          Want a real-life Indian analogy or need a bank term decoded before the quiz?
        </Text>

        <Pressable
          style={styles.aiChip}
          onPress={() => askAI('analogy')}
          disabled={aiLoading}
        >
          <Text style={styles.aiChipText}>
            🇮🇳 Explain Module {activeModule.moduleNumber} with a ₹100 / UPI Example
          </Text>
        </Pressable>

        <View style={styles.jargonRow}>
          <TextInput
            style={styles.jargonInput}
            placeholder="Ask or decode term (e.g. CUR, Sweep FD, NAV)..."
            value={jargonInput}
            onChangeText={setJargonInput}
          />
          <Pressable
            style={styles.decodeBtn}
            onPress={() => askAI('jargon')}
            disabled={aiLoading}
          >
            <Text style={styles.decodeBtnText}>Decode 🔍</Text>
          </Pressable>
        </View>

        {aiLoading && (
          <ActivityIndicator size="small" style={{ marginTop: 15 }} />
        )}

        {aiError && !aiLoading && (
          <ErrorBanner message={aiError} onRetry={() => askAI(jargonInput ? 'jargon' : 'analogy')} />
        )}

        {aiResponse && !aiLoading && (
          <View style={styles.aiResultBox}>
            <Text style={styles.aiResultTitle}>{aiResponse.headline}</Text>
            <Text style={styles.aiResultText}>{aiResponse.explanation}</Text>
            <Text style={styles.aiRule}>💡 {aiResponse.actionableRule}</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb', padding: 18 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 6 },
  icon: { fontSize: 46 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#0f172a' },
  category: { color: '#2563eb', fontWeight: '700', fontSize: 13 },
  stepHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
    marginTop: 18,
    marginBottom: 8,
  },
  moduleTabs: {
    flexDirection: 'row',
    gap: 8,
  },
  moduleTab: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  moduleTabActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  moduleTabNum: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#1e293b',
  },
  moduleTabLevel: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
    fontWeight: '600',
  },
  moduleTabTextActive: {
    color: '#ffffff',
  },
  contentCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    marginTop: 16,
  },
  levelBadge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 10,
  },
  levelBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  contentTitle: { fontSize: 19, fontWeight: 'bold', marginBottom: 12, color: '#0f172a' },
  content: { fontSize: 15, lineHeight: 25, color: '#334155' },
  quizCard: {
    backgroundColor: '#eff6ff',
    borderWidth: 1.5,
    borderColor: '#93c5fd',
    padding: 18,
    borderRadius: 16,
    marginTop: 18,
  },
  quizTitle: { fontSize: 18, fontWeight: 'bold', color: '#1e3a8a' },
  quizInfo: { marginTop: 6, color: '#3b82f6', fontSize: 13 },
  button: {
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 12,
    marginTop: 14,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  aiCard: {
    backgroundColor: '#eef2ff',
    borderWidth: 1,
    borderColor: '#c7d2fe',
    padding: 18,
    borderRadius: 16,
    marginTop: 18,
    marginBottom: 40,
  },
  aiHeader: { fontSize: 16, fontWeight: 'bold', color: '#312e81' },
  aiSub: { fontSize: 13, color: '#4338ca', marginTop: 4, marginBottom: 12 },
  aiChip: {
    backgroundColor: '#4f46e5',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  aiChipText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  jargonRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  jargonInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  decodeBtn: {
    backgroundColor: '#1e1b4b',
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  decodeBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  aiResultBox: {
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 12,
    marginTop: 14,
  },
  aiResultTitle: { fontWeight: 'bold', fontSize: 15, color: '#1e1b4b' },
  aiResultText: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
  },
  aiRule: {
    marginTop: 10,
    fontWeight: 'bold',
    color: '#16a34a',
    fontSize: 13,
  },
});
