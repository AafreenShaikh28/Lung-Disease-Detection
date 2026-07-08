import { CoughRecorder } from '@/components/cough-recorder';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  HeartPulseIcon,
  HistoryIcon,
  ShieldCheckIcon,
} from '@/components/ui/icons';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { PredictionResult, uploadCoughAudio } from '@/services/api';
import { useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';

export default function HomeScreen() {
  const colors = useTheme();
  const scheme = useColorScheme();
  const isDarkMode = scheme === 'dark';

  // State Management
  const [recordedUri, setRecordedUri] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Theme palette, sourced from constants/theme.ts (Colors.light / Colors.dark).
  // `error`/`errorGlow` aren't part of the shared theme, so they stay as a
  // fixed semantic red regardless of light/dark mode.
  const palette = {
    background: colors.background,
    card: colors.card,
    text: colors.text,
    textSecondary: colors.textSecondary,
    primary: colors.primary,
    primaryGlow: colors.primaryGlow,
    accent: colors.accent,
    accentGlow: colors.accentGlow,
    error: '#EF4444',
    errorGlow: 'rgba(239, 68, 68, 0.08)',
  };

  const handleRecordingComplete = (uri: string | null) => {
    setRecordedUri(uri);
    // Clear out past analysis results when a new recording is processed/discarded
    setResult(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!recordedUri) return;
    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    try {
      const response = await uploadCoughAudio(recordedUri);
      setResult(response);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred during analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleViewHistory = () => {
    alert('History feature is currently not connected to a local database.');
  };

  const handleUploadPlaceholder = () => {
    alert('Document upload picker will open here.');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.background }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={styles.header}>
          <View style={[styles.badge, { backgroundColor: palette.primaryGlow }]}>
            <HeartPulseIcon color={palette.primary} />
            <Text style={[styles.badgeText, { color: palette.primary }]}>AI Respiratory Assistant</Text>
          </View>
          <Text style={[styles.title, { color: palette.text }]}>Cough Analyzer</Text>
          <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
            Analyze cough sound patterns to detect potential respiratory conditions.
          </Text>
        </View>

        {/* Audio Recorder Module */}
        <CoughRecorder onRecordingComplete={handleRecordingComplete} />

        {/* Analyze Submission Action */}
        {recordedUri && !result && (
          <View style={styles.actionBlock}>
            <Button
              title="Analyze Audio Now"
              onPress={handleAnalyze}
              variant="primary"
              size="large"
              loading={isAnalyzing}
              disabled={isAnalyzing}
              style={styles.submitBtn}
            />
          </View>
        )}

        {/* Analysis Loading State */}
        {isAnalyzing && (
          <Card style={styles.resultCard} shadow={true} bordered={true}>
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color={palette.primary} />
              <Text style={[styles.loadingText, { color: palette.text }]}>Analyzing cough acoustic frequencies...</Text>
              <Text style={[styles.loadingSubtext, { color: palette.textSecondary }]}>
                This may take a few seconds
              </Text>
            </View>
          </Card>
        )}

        {/* Error Display */}
        {error && (
          <Card style={[styles.resultCard, { backgroundColor: palette.errorGlow, borderColor: 'rgba(239, 68, 68, 0.2)' }]} shadow={false} bordered={true}>
            <View style={styles.centerContainer}>
              <Text style={[styles.errorTitle, { color: palette.error }]}>Analysis Failed</Text>
              <Text style={[styles.errorDescription, { color: palette.textSecondary }]}>{error}</Text>
              <Button
                title="Retry Analysis"
                onPress={handleAnalyze}
                variant="outline"
                size="medium"
                style={{ marginTop: Spacing.two }}
              />
            </View>
          </Card>
        )}

        {/* Prediction Results Display */}
        {result && (
          <Card style={styles.resultCard} shadow={true} bordered={true}>
            <View style={styles.resultContainer}>
              <Text style={[styles.resultLabel, { color: palette.textSecondary }]}>DIAGNOSTIC PREDICTION</Text>
              <Text style={[styles.predictionText, { color: palette.primary }]}>
                {result.prediction}
              </Text>
              <View style={styles.confidenceRow}>
                <Text style={[styles.confidenceLabel, { color: palette.textSecondary }]}>Confidence Score:</Text>
                <Text style={[styles.confidenceValue, { color: palette.accent }]}>
                  {result.confidence ? `${(result.confidence * 100).toFixed(1)}%` : 'N/A'}
                </Text>
              </View>
              <View style={[styles.divider, { backgroundColor: isDarkMode ? '#3A2D2A' : '#F1E5E0' }]} />
              <Text style={[styles.disclaimerText, { color: palette.textSecondary }]}>
                Important Disclaimer: This assessment is generated by an artificial intelligence model and is for screening purposes only. It does not constitute formal medical diagnosis or advice. If you feel unwell, consult a doctor immediately.
              </Text>
            </View>
          </Card>
        )}

        {/* Additional Utility Actions */}
        {!recordedUri && (
          <View style={styles.actionContainer}>
            <Button
              title="Upload Audio File"
              onPress={handleUploadPlaceholder}
              variant="outline"
              size="large"
              style={styles.actionButton}
            />
            <Button
              title="View History"
              onPress={handleViewHistory}
              variant="ghost"
              size="medium"
              icon={<HistoryIcon color={palette.text} />}
              style={styles.historyButton}
            />
          </View>
        )}

        {/* Tips / Privacy Card */}
        <Card style={[styles.tipCard, { backgroundColor: palette.accentGlow, borderColor: 'transparent' }]} shadow={false} bordered={false}>
          <View style={styles.tipLayout}>
            <ShieldCheckIcon color={palette.accent} />
            <View style={styles.tipTextContainer}>
              <Text style={[styles.tipTitle, { color: palette.text }]}>Secure & Encrypted</Text>
              <Text style={[styles.tipDescription, { color: palette.textSecondary }]}>
                Your voice and audio recordings are HIPAA compliant and encrypted. We do not share raw voice data.
              </Text>
            </View>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    padding: Spacing.four,
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: '100%',
  },
  header: {
    alignItems: 'center',
    width: '100%',
    marginTop: Spacing.two,
    marginBottom: Spacing.four,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one * 1.2,
    borderRadius: 99,
    marginBottom: Spacing.two,
    gap: Spacing.two,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.5,
    marginBottom: Spacing.one,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: Spacing.three,
  },
  actionBlock: {
    width: '100%',
    maxWidth: 480,
    marginBottom: Spacing.four,
  },
  submitBtn: {
    width: '100%',
    shadowColor: '#0066cc',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  resultCard: {
    width: '100%',
    maxWidth: 480,
    padding: Spacing.four,
    marginBottom: Spacing.four,
  },
  centerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.two,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: Spacing.three,
    textAlign: 'center',
  },
  loadingSubtext: {
    fontSize: 13,
    marginTop: 4,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: Spacing.one,
  },
  errorDescription: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  resultContainer: {
    width: '100%',
    alignItems: 'center',
  },
  resultLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: Spacing.one,
  },
  predictionText: {
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: Spacing.two,
  },
  confidenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    marginBottom: Spacing.three,
  },
  confidenceLabel: {
    fontSize: 14,
  },
  confidenceValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  divider: {
    width: '100%',
    height: 1,
    marginVertical: Spacing.three,
  },
  disclaimerText: {
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
  },
  actionContainer: {
    width: '100%',
    maxWidth: 480,
    gap: Spacing.three,
    marginBottom: Spacing.five,
  },
  actionButton: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  historyButton: {
    marginTop: Spacing.one,
  },
  tipCard: {
    width: '100%',
    maxWidth: 480,
    borderRadius: 20,
    marginBottom: Spacing.two,
  },
  tipLayout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
    padding: Spacing.one,
  },
  tipTextContainer: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  tipDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
});