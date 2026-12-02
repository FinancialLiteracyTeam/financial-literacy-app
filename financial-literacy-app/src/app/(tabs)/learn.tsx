import {
  Text,
  StyleSheet,
  ScrollView,
  View,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LessonCard from '../../components/LessonCard';
import ErrorBanner from '../../components/ErrorBanner';

type Lesson = {
  _id: string;
  title: string;
  description: string;
  icon: string;
  content: string;
  category: string;
  order: number;
  isPublished: boolean;
};

export default function Learn() {
  const { token } = useAuth();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const data = await api.getLessons();
      if (data.success) {
        setLessons(data.lessons);
      } else {
        setError(data.message || 'Unable to load lessons.');
      }

      if (token) {
        const progData = await api.getProgress(token);
        if (progData.success && Array.isArray(progData.progress)) {
          const map: Record<string, string> = {};
          progData.progress.forEach((p: any) => {
            if (p.lesson && p.lesson._id) {
              const pct =
                p.totalQuestions > 0
                  ? Math.round((p.quizScore / p.totalQuestions) * 100)
                  : 100;
              map[p.lesson._id] = `✅ ${pct}% (${p.quizScore}/${p.totalQuestions})`;
            }
          });
          setProgressMap(map);
        }
      }
    } catch (err) {
      console.error('Failed to fetch lessons:', err);
      setError('Unable to reach server. Pull down or tap Retry.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      <Text style={styles.title}>Learn</Text>
      <Text style={styles.subtitle}>
        Build your financial knowledge with interactive AI-assisted lessons.
      </Text>

      {error && <ErrorBanner message={error} onRetry={fetchData} />}

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" />
          <Text style={styles.loadingText}>Loading lessons...</Text>
        </View>
      ) : (
        lessons.map((lesson) => (
          <LessonCard
            key={lesson._id}
            icon={lesson.icon}
            title={lesson.title}
            description={lesson.description}
            progress={progressMap[lesson._id] || 'Not started'}
            onPress={() =>
              router.push({
                pathname: '/lesson/[id]',
                params: { id: lesson._id },
              })
            }
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f7fb',
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 15,
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    marginTop: 5,
    marginBottom: 25,
  },
  loading: {
    alignItems: 'center',
    marginTop: 40,
  },
  loadingText: {
    marginTop: 10,
    color: '#666666',
  },
});
