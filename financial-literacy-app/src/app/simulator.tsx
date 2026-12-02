import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ErrorBanner from '../components/ErrorBanner';

export default function SimulatorScreen() {
  const { user, token, refreshProfile } = useAuth();
  const [scenario, setScenario] = useState<any>(null);
  const [outcome, setOutcome] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (token) {
      loadScenario();
    } else {
      setLoading(false);
      setError('Please login to use the AI Financial Simulator.');
    }
  }, [token]);

  const loadScenario = async () => {
    if (!token) {
      setLoading(false);
      setError('Please login to use the AI Financial Simulator.');
      return;
    }
    setLoading(true);
    setOutcome(null);
    setError(null);
    try {
      const res = await api.getNextScenario(token);
      if (res.success) {
        setScenario(res.scenario);
      } else {
        setError(res.message || 'Could not load AI scenario.');
      }
    } catch (err) {
      console.error('Load scenario error:', err);
      setError('Unable to reach server. Check that the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (option: any) => {
    if (!token || !scenario) return;
    setEvaluating(true);
    setError(null);
    try {
      const res = await api.evaluateScenario(
        scenario.scenarioTitle,
        scenario.situation,
        option,
        token
      );
      if (res.success) {
        setOutcome(res.outcome);
        await refreshProfile();
      } else {
        setError(res.message || 'Could not evaluate your decision.');
      }
    } catch (err) {
      console.error('Evaluate error:', err);
      setError('Unable to reach server while evaluating decision.');
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Live Virtual Wallet & CIBIL Header */}
      <View style={styles.statsBar}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Virtual Savings</Text>
          <Text style={styles.statValue}>
            ₹{(user?.virtualBalance ?? 50000).toLocaleString('en-IN')}
          </Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Simulated CIBIL</Text>
          <Text style={styles.statValue}>{user?.virtualCreditScore ?? 750}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Total XP</Text>
          <Text style={styles.statValue}>⭐ {user?.xp ?? 0}</Text>
        </View>
      </View>

      {error && <ErrorBanner message={error} onRetry={loadScenario} />}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4f46e5" />
          <Text style={styles.loadingText}>
            AI is generating a real-life Indian financial dilemma...
          </Text>
        </View>
      ) : scenario ? (
        <View style={styles.card}>
          <Text style={styles.badge}>AI LIFE SCENARIO</Text>
          <Text style={styles.title}>{scenario.scenarioTitle}</Text>
          <Text style={styles.situation}>{scenario.situation}</Text>

          <Text style={styles.chooseHeader}>How will you handle this?</Text>

          {scenario.options?.map((opt: any, idx: number) => (
            <Pressable
              key={idx}
              disabled={evaluating || !!outcome}
              style={styles.optionBtn}
              onPress={() => handleDecision(opt)}
            >
              <Text style={styles.optionTag}>{opt.tag}</Text>
              <Text style={styles.optionText}>{opt.label}</Text>
            </Pressable>
          ))}

          {evaluating && (
            <View style={{ marginTop: 15, alignItems: 'center' }}>
              <ActivityIndicator color="#2563eb" />
              <Text style={{ marginTop: 6, color: '#64748b' }}>
                Calculating 6-month compounding & CIBIL impact...
              </Text>
            </View>
          )}

          {outcome && (
            <View style={styles.outcomeCard}>
              <Text style={styles.verdict}>{outcome.verdict}</Text>
              <Text style={styles.impact}>{outcome.sixMonthImpact}</Text>

              <View style={styles.deltaRow}>
                <Text
                  style={[
                    styles.deltaBadge,
                    { color: outcome.balanceDelta >= 0 ? '#16a34a' : '#dc2626' },
                  ]}
                >
                  Savings: {outcome.balanceDelta >= 0 ? '+' : ''}₹
                  {outcome.balanceDelta}
                </Text>
                <Text
                  style={[
                    styles.deltaBadge,
                    {
                      color:
                        outcome.creditScoreDelta >= 0 ? '#16a34a' : '#dc2626',
                    },
                  ]}
                >
                  CIBIL: {outcome.creditScoreDelta >= 0 ? '+' : ''}
                  {outcome.creditScoreDelta} pts
                </Text>
                <Text style={[styles.deltaBadge, { color: '#2563eb' }]}>
                  +{outcome.xpAwarded} XP
                </Text>
              </View>

              <Text style={styles.proTip}>💡 {outcome.proTip}</Text>

              <Pressable style={styles.nextBtn} onPress={loadScenario}>
                <Text style={styles.nextBtnText}>
                  Next Monthly Dilemma ➡️
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb', padding: 18 },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: '#1e1b4b',
    borderRadius: 16,
    padding: 16,
    justifyContent: 'space-between',
  },
  statBox: { alignItems: 'center', flex: 1 },
  statLabel: { color: '#a5b4fc', fontSize: 12 },
  statValue: { color: '#ffffff', fontSize: 18, fontWeight: 'bold', marginTop: 4 },
  center: { alignItems: 'center', marginTop: 60 },
  loadingText: { marginTop: 12, color: '#475569', textAlign: 'center' },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 20,
    marginTop: 18,
    marginBottom: 40,
  },
  badge: {
    color: '#4f46e5',
    fontWeight: 'bold',
    fontSize: 11,
    letterSpacing: 1,
  },
  title: { fontSize: 22, fontWeight: 'bold', marginTop: 6 },
  situation: {
    fontSize: 16,
    color: '#334155',
    lineHeight: 24,
    marginTop: 10,
  },
  chooseHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  optionBtn: {
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    backgroundColor: '#f8fafc',
  },
  optionTag: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#2563eb',
    marginBottom: 4,
  },
  optionText: { fontSize: 15, color: '#1e293b', fontWeight: '500' },
  outcomeCard: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#93c5fd',
    borderRadius: 14,
    padding: 16,
    marginTop: 18,
  },
  verdict: { fontSize: 18, fontWeight: 'bold', color: '#1e3a8a' },
  impact: { fontSize: 14, color: '#1e293b', lineHeight: 21, marginTop: 8 },
  deltaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    backgroundColor: '#ffffff',
    padding: 10,
    borderRadius: 10,
  },
  deltaBadge: { fontWeight: 'bold', fontSize: 13 },
  proTip: {
    marginTop: 12,
    fontSize: 13,
    color: '#15803d',
    fontWeight: '600',
    lineHeight: 19,
  },
  nextBtn: {
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  nextBtnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 15 },
});
