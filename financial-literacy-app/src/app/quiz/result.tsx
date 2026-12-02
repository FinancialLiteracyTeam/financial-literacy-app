import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function QuizResult() {
  const { result, quizId, moduleNumber } = useLocalSearchParams();
  const { refreshProfile } = useAuth();

  const quizResult = JSON.parse(result as string);
  const {
    quizTitle,
    lessonId,
    score,
    totalQuestions,
    percentage,
    xpEarned,
    breakdown = [],
    wrongQuestionIndices = [],
  } = quizResult;

  const currentMod = Number(moduleNumber || quizResult.moduleNumber || 1);
  const hasWrongAnswers = wrongQuestionIndices.length > 0;

  useEffect(() => {
    refreshProfile();
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.emoji}>
        {!hasWrongAnswers ? '🏆' : '📝'}
      </Text>

      <Text style={styles.title}>
        {!hasWrongAnswers
          ? `Module ${currentMod} Mastered!`
          : `You got ${score} of ${totalQuestions} right`}
      </Text>

      <Text style={styles.subtitle}>{quizTitle}</Text>

      <View style={styles.scoreRow}>
        <Text style={styles.scoreBadge}>Score: {percentage}%</Text>
        <Text style={styles.xpBadge}>+{xpEarned} XP Earned</Text>
      </View>

      {/* Action Buttons: Selective Retry for Wrong Questions OR Advance to Next Module */}
      {hasWrongAnswers ? (
        <View style={styles.retryBox}>
          <Text style={styles.retryBoxTitle}>
            ⚠️ You missed {wrongQuestionIndices.length} question(s)
          </Text>
          <Text style={styles.retryBoxSub}>
            Read the explanations below to see why your choice was wrong, then
            re-test ONLY the {wrongQuestionIndices.length} missed question(s)!
          </Text>
          <Pressable
            style={styles.retryWrongBtn}
            onPress={() =>
              router.replace({
                pathname: '/quiz/[id]',
                params: {
                  id: quizId as string,
                  moduleNumber: String(currentMod),
                  retryIndices: wrongQuestionIndices.join(','),
                },
              })
            }
          >
            <Text style={styles.retryWrongBtnText}>
              🔄 Retry Only {wrongQuestionIndices.length} Wrong Question(s)
            </Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.successBox}>
          <Text style={styles.successTitle}>
            🎉 100% Accuracy! Ready for the next level?
          </Text>
          {currentMod < 3 && lessonId ? (
            <Pressable
              style={styles.nextModBtn}
              onPress={() =>
                router.replace({
                  pathname: '/lesson/[id]',
                  params: {
                    id: lessonId,
                    mod: String(currentMod + 1),
                  },
                })
              }
            >
              <Text style={styles.nextModBtnText}>
                Unlock Module {currentMod + 1} (
                {currentMod + 1 === 2 ? 'Intermediate' : 'Advanced'}) ➡️
              </Text>
            </Pressable>
          ) : null}
        </View>
      )}

      {/* Detailed Question-by-Question Breakdown */}
      <View style={styles.reviewSection}>
        <Text style={styles.reviewHeader}>
          Detailed Answer Breakdown & Explanations
        </Text>

        {breakdown.map((item: any, idx: number) => (
          <View
            key={idx}
            style={[
              styles.reviewCard,
              item.isCorrect ? styles.cardCorrectBorder : styles.cardWrongBorder,
            ]}
          >
            <View style={styles.statusHeader}>
              <Text
                style={[
                  styles.statusTag,
                  item.isCorrect ? styles.statusCorrect : styles.statusWrong,
                ]}
              >
                {item.isCorrect
                  ? '✅ CORRECT — You picked the right option!'
                  : '❌ INCORRECT — Needs review'}
              </Text>
            </View>

            <Text style={styles.reviewQ}>
              Q{item.originalIndex + 1}: {item.question}
            </Text>

            {item.isCorrect ? (
              <View style={styles.pickedRightBox}>
                <Text style={styles.pickedRightLabel}>Your Correct Pick:</Text>
                <Text style={styles.pickedRightValue}>✓ {item.userAnswer}</Text>
              </View>
            ) : (
              <View style={{ marginTop: 8 }}>
                <View style={styles.pickedWrongBox}>
                  <Text style={styles.pickedWrongLabel}>Your Choice:</Text>
                  <Text style={styles.pickedWrongValue}>✗ {item.userAnswer}</Text>
                </View>

                <View style={styles.pickedRightBox}>
                  <Text style={styles.pickedRightLabel}>Correct Option:</Text>
                  <Text style={styles.pickedRightValue}>
                    ✓ {item.correctAnswer}
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.explanationBox}>
              <Text style={styles.explanationTitle}>
                {item.isCorrect ? '💡 Why this is right:' : '💡 Why it was wrong:'}
              </Text>
              <Text style={styles.explanationText}>{item.explanation}</Text>
            </View>
          </View>
        ))}
      </View>

      <Pressable
        style={styles.secondaryButton}
        onPress={() =>
          lessonId
            ? router.replace({
                pathname: '/lesson/[id]',
                params: { id: lessonId, mod: String(currentMod) },
              })
            : router.replace('/(tabs)/learn')
        }
      >
        <Text style={styles.secondaryText}>Back to Learning Modules</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f5f7fb',
    alignItems: 'center',
    padding: 18,
    paddingBottom: 50,
  },
  emoji: { fontSize: 48, marginTop: 10 },
  title: { fontSize: 24, fontWeight: 'bold', marginTop: 8, color: '#0f172a' },
  subtitle: { fontSize: 14, color: '#64748b', marginTop: 4, textAlign: 'center' },
  scoreRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
  },
  scoreBadge: {
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    fontWeight: 'bold',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    fontSize: 15,
  },
  xpBadge: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
    fontWeight: 'bold',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    fontSize: 15,
  },
  retryBox: {
    width: '100%',
    backgroundColor: '#fffbeb',
    borderWidth: 1.5,
    borderColor: '#f59e0b',
    borderRadius: 16,
    padding: 16,
    marginTop: 18,
  },
  retryBoxTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#b45309',
  },
  retryBoxSub: {
    fontSize: 13,
    color: '#92400e',
    marginTop: 4,
    lineHeight: 19,
  },
  retryWrongBtn: {
    backgroundColor: '#d97706',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  retryWrongBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  successBox: {
    width: '100%',
    backgroundColor: '#dcfce7',
    borderWidth: 1.5,
    borderColor: '#22c55e',
    borderRadius: 16,
    padding: 16,
    marginTop: 18,
    alignItems: 'center',
  },
  successTitle: {
    color: '#15803d',
    fontWeight: 'bold',
    fontSize: 15,
  },
  nextModBtn: {
    backgroundColor: '#16a34a',
    width: '100%',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  nextModBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  reviewSection: { width: '100%', marginTop: 22 },
  reviewHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#0f172a',
  },
  reviewCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 14,
    marginBottom: 14,
    borderWidth: 1.5,
  },
  cardCorrectBorder: { borderColor: '#86efac' },
  cardWrongBorder: { borderColor: '#fca5a5' },
  statusHeader: { marginBottom: 8 },
  statusTag: { fontSize: 12, fontWeight: 'bold' },
  statusCorrect: { color: '#16a34a' },
  statusWrong: { color: '#dc2626' },
  reviewQ: { fontWeight: 'bold', fontSize: 16, color: '#1e293b', lineHeight: 22 },
  pickedRightBox: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    padding: 10,
    borderRadius: 10,
    marginTop: 8,
  },
  pickedRightLabel: { fontSize: 11, fontWeight: 'bold', color: '#15803d' },
  pickedRightValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#166534',
    marginTop: 2,
  },
  pickedWrongBox: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    padding: 10,
    borderRadius: 10,
  },
  pickedWrongLabel: { fontSize: 11, fontWeight: 'bold', color: '#dc2626' },
  pickedWrongValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#991b1b',
    marginTop: 2,
  },
  explanationBox: {
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
  },
  explanationTitle: { fontSize: 12, fontWeight: 'bold', color: '#334155' },
  explanationText: {
    fontSize: 13,
    color: '#475569',
    marginTop: 4,
    lineHeight: 19,
  },
  secondaryButton: {
    width: '100%',
    backgroundColor: '#e2e8f0',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  secondaryText: { color: '#1e293b', fontSize: 15, fontWeight: 'bold' },
});
