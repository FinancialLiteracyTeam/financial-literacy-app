import { View, Text, Pressable, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

type Badge = {
  icon: string;
  title: string;
  hint: string;
  unlocked: boolean;
};

export default function Profile() {
  const { user, token, logout, refreshProfile } = useAuth();
  const [completedCount, setCompletedCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = useCallback(async () => {
    await refreshProfile();
    if (token) {
      try {
        const res = await api.getProgress(token);
        if (res.success && Array.isArray(res.progress)) {
          const done = res.progress.filter((p: any) => p.completed).length;
          setCompletedCount(done);
        }
      } catch (err) {
        console.error('Profile progress error:', err);
      }
    }
  }, [token, refreshProfile]);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [loadStats])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const xp = user?.xp ?? 0;
  const level = user?.level ?? 1;
  const streak = user?.streak ?? 1;
  const balance = user?.virtualBalance ?? 50000;
  const cibil = user?.virtualCreditScore ?? 750;

  const badges: Badge[] = [
    {
      icon: '🌱',
      title: 'First Step',
      hint: 'Earn your first XP',
      unlocked: xp > 0,
    },
    {
      icon: '🔥',
      title: 'Consistent Learner',
      hint: 'Reach a 3-day streak',
      unlocked: streak >= 3,
    },
    {
      icon: '🏆',
      title: 'Finance Pro',
      hint: 'Reach Level 2 (100+ XP)',
      unlocked: level >= 2,
    },
    {
      icon: '🛡️',
      title: 'Credit Champion',
      hint: 'Boost CIBIL to 780+',
      unlocked: cibil >= 780,
    },
    {
      icon: '💎',
      title: 'Wealth Builder',
      hint: 'Grow savings to ₹55,000+',
      unlocked: balance >= 55000,
    },
    {
      icon: '🎓',
      title: 'Curriculum Master',
      hint: 'Complete all 4 tracks',
      unlocked: completedCount >= 4,
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      <Text style={styles.avatar}>👤</Text>

      <Text style={styles.name}>{user?.name || 'Learner'}</Text>
      <Text style={styles.email}>{user?.email || ''}</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Your Live Statistics</Text>
        <Text style={styles.stat}>⭐ {xp} Total XP</Text>
        <Text style={styles.stat}>🏆 Level {level}</Text>
        <Text style={styles.stat}>🔥 {streak} Day Learning Streak</Text>
        <Text style={styles.stat}>✅ {completedCount} Tracks Completed</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>AI Sandbox Portfolio</Text>
        <Text style={styles.stat}>
          🏦 Virtual Savings: ₹{balance.toLocaleString('en-IN')}
        </Text>
        <Text style={styles.stat}>
          📊 Simulated CIBIL Score: {cibil} / 900
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Achievements ({unlockedCount}/{badges.length})
        </Text>
        <View style={styles.badgeGrid}>
          {badges.map((badge) => (
            <View
              key={badge.title}
              style={[
                styles.badgeItem,
                badge.unlocked ? styles.badgeUnlocked : styles.badgeLocked,
              ]}
            >
              <Text style={styles.badgeIcon}>{badge.icon}</Text>
              <Text
                style={[
                  styles.badgeTitle,
                  !badge.unlocked && styles.badgeLockedText,
                ]}
              >
                {badge.title}
              </Text>
              <Text style={styles.badgeHint}>
                {badge.unlocked ? 'Unlocked' : badge.hint}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <Pressable style={styles.logout} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 25,
    paddingBottom: 45,
    alignItems: 'center',
    backgroundColor: '#f5f7fb',
    flexGrow: 1,
  },
  avatar: {
    fontSize: 70,
    marginTop: 25,
  },
  name: {
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 12,
  },
  email: {
    color: '#666666',
    marginTop: 4,
  },
  card: {
    width: '100%',
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 15,
    marginTop: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  stat: {
    fontSize: 16,
    marginTop: 10,
    color: '#1f2937',
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 6,
  },
  badgeItem: {
    width: '48%',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
  },
  badgeUnlocked: {
    backgroundColor: '#eff6ff',
    borderColor: '#93c5fd',
  },
  badgeLocked: {
    backgroundColor: '#f8fafc',
    borderColor: '#e2e8f0',
    opacity: 0.7,
  },
  badgeIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  badgeTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  badgeLockedText: {
    color: '#64748b',
  },
  badgeHint: {
    fontSize: 11,
    color: '#475569',
    marginTop: 2,
  },
  logout: {
    marginTop: 30,
    backgroundColor: '#fee2e2',
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 12,
  },
  logoutText: {
    color: '#dc2626',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
