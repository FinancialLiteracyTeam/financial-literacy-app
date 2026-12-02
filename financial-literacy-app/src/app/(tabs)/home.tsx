import { View, Text, StyleSheet, ScrollView, Pressable, RefreshControl } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import ProgressCard from '../../components/ProgressCard';
import LessonCard from '../../components/LessonCard';
import ActionCard from '../../components/ActionCard';
import ErrorBanner from '../../components/ErrorBanner';
import { useAuth } from '@/context/AuthContext';
import { api } from '../../services/api';

export default function Home() {
  const { user, token, refreshProfile } = useAuth();
  const [nextLesson, setNextLesson] = useState<any>(null);
  const [completedCount, setCompletedCount] = useState(0);
  const [totalLessons, setTotalLessons] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setError(null);
      await refreshProfile();
      const lessonsRes = await api.getLessons();
      if (!lessonsRes.success) {
        setError(lessonsRes.message || 'Could not load lessons from server.');
        return;
      }
      const allLessons = lessonsRes.lessons || [];
      setTotalLessons(allLessons.length);

      if (token) {
        const progRes = await api.getProgress(token);
        const completedIds = new Set(
          (progRes.progress || [])
            .filter((p: any) => p.completed && p.lesson)
            .map((p: any) => p.lesson._id)
        );
        setCompletedCount(completedIds.size);

        const uncompleted = allLessons.find((l: any) => !completedIds.has(l._id));
        setNextLesson(uncompleted || allLessons[0] || null);
      } else if (allLessons.length > 0) {
        setNextLesson(allLessons[0]);
      }
    } catch (err) {
      console.error('Dashboard load error:', err);
      setError('Unable to reach the backend server. Check that it is running.');
    }
  }, [token, refreshProfile]);

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboard();
    setRefreshing(false);
  };

  const xp = user?.xp ?? 0;
  const level = user?.level ?? 1;
  const progressInLevel = xp % 100;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.greeting}>Hello 👋</Text>
          <Text style={styles.title}>{user?.name || 'Learner'}</Text>
        </View>
        <View style={styles.streakBadge}>
          <Text style={styles.streakText}>🔥 {user?.streak ?? 1} Day</Text>
        </View>
      </View>

      <Text style={styles.subtitle}>
        Master money skills with AI simulations, adaptive quizzes & live tracking.
      </Text>

      {error && <ErrorBanner message={error} onRetry={loadDashboard} />}

      <ProgressCard xp={xp} level={level} progress={progressInLevel} />

      {/* AI Sandbox Hero Banner */}
      <Pressable
        style={styles.aiBanner}
        onPress={() => router.push('/simulator')}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.aiBadge}>✨ NEW AI FEATURE</Text>
          <Text style={styles.aiBannerTitle}>AI Financial Life Simulator</Text>
          <Text style={styles.aiBannerDesc}>
            Test real-life EMI, Credit Card & SIP decisions. Virtual Balance: ₹
            {(user?.virtualBalance ?? 50000).toLocaleString('en-IN')} | CIBIL:{' '}
            {user?.virtualCreditScore ?? 750}
          </Text>
        </View>
        <Text style={styles.aiArrow}>🚀</Text>
      </Pressable>

      <Text style={styles.sectionTitle}>Continue Learning</Text>

      {nextLesson ? (
        <LessonCard
          icon={nextLesson.icon || '💰'}
          title={nextLesson.title}
          description={`${completedCount} of ${totalLessons} modules completed`}
          progress={`${completedCount} / ${totalLessons}`}
          onPress={() =>
            router.push({
              pathname: '/lesson/[id]',
              params: { id: nextLesson._id },
            })
          }
        />
      ) : (
        <LessonCard
          icon="📚"
          title="Explore Financial Modules"
          description="Start your first lesson on Budgeting, Saving, Credit or Investing"
          progress="Start"
          onPress={() => router.push('/(tabs)/learn')}
        />
      )}

      <Text style={styles.sectionTitle}>Quick Actions</Text>

      <View style={styles.actionRow}>
        <ActionCard
          icon="🤖"
          title="AI Simulator"
          onPress={() => router.push('/simulator')}
        />
        <ActionCard
          icon="📚"
          title="Lessons"
          onPress={() => router.push('/(tabs)/learn')}
        />
        <ActionCard
          icon="🏆"
          title="Rankings"
          onPress={() => router.push('/(tabs)/leaderboard')}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f7fb',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
  },
  greeting: {
    fontSize: 16,
    color: '#666666',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 2,
  },
  streakBadge: {
    backgroundColor: '#fff7ed',
    borderWidth: 1,
    borderColor: '#fed7aa',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  streakText: {
    color: '#ea580c',
    fontWeight: 'bold',
    fontSize: 14,
  },
  subtitle: {
    fontSize: 15,
    color: '#666666',
    marginTop: 8,
    lineHeight: 22,
  },
  aiBanner: {
    backgroundColor: '#1e1b4b',
    borderRadius: 18,
    padding: 20,
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  aiBadge: {
    color: '#a5b4fc',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  aiBannerTitle: {
    color: '#ffffff',
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 4,
  },
  aiBannerDesc: {
    color: '#cbd5e1',
    fontSize: 13,
    marginTop: 6,
    lineHeight: 19,
  },
  aiArrow: {
    fontSize: 32,
    marginLeft: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 25,
    marginBottom: 12,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 35,
  },
});
