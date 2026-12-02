import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ErrorBanner from '../../components/ErrorBanner';

export default function Leaderboard() {
  const { user: currentUser } = useAuth();
  const [leaders, setLeaders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadLeaderboard = useCallback(async () => {
    try {
      setError(null);
      const data = await api.getLeaderboard();
      if (data.success) {
        setLeaders(data.leaderboard);
      } else {
        setError(data.message || 'Unable to load leaderboard.');
      }
    } catch (err) {
      console.error('Leaderboard error:', err);
      setError('Unable to reach server. Pull down or tap Retry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadLeaderboard();
    }, [loadLeaderboard])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadLeaderboard();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      <Text style={styles.title}>Leaderboard 🏆</Text>
      <Text style={styles.subtitle}>
        Live rankings based on Quiz XP & AI Financial Simulator performance.
      </Text>

      {error && <ErrorBanner message={error} onRetry={loadLeaderboard} />}

      {loading ? (
        <ActivityIndicator size="large" style={{ marginTop: 40 }} />
      ) : (
        leaders.map((item, idx) => {
          const isMe = currentUser?._id === item._id;
          return (
            <View
              key={item._id || idx}
              style={[styles.card, isMe && styles.myCard]}
            >
              <Text style={styles.rank}>
                {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
              </Text>

              <View style={styles.userInfo}>
                <Text style={styles.name}>
                  {item.name} {isMe ? '(You)' : ''}
                </Text>
                <Text style={styles.meta}>
                  Level {item.level || 1} • 🔥 {item.streak || 1}d streak • CIBIL{' '}
                  {item.virtualCreditScore || 750}
                </Text>
              </View>

              <Text style={styles.xp}>⭐ {item.xp} XP</Text>
            </View>
          );
        })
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
    color: '#666666',
    marginTop: 5,
    marginBottom: 25,
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 18,
    borderRadius: 15,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  myCard: {
    borderWidth: 2,
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  rank: {
    fontSize: 22,
    fontWeight: 'bold',
    width: 48,
  },
  userInfo: {
    flex: 1,
  },
  name: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  meta: {
    color: '#666666',
    fontSize: 13,
    marginTop: 4,
  },
  xp: {
    fontWeight: 'bold',
    color: '#2563eb',
    fontSize: 15,
  },
});
