import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { useAudioRecorder } from '@/hooks/use-audio-recorder';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { MicIcon, HistoryIcon } from '@/components/ui/icons';

interface CoughRecorderProps {
  onRecordingComplete: (uri: string | null) => void;
}

// Recording/success states stay semantic red/green regardless of theme —
// only the idle/neutral state follows the app's primary color.
const SEMANTIC = {
  recording: '#EF4444',
  recordingGlow: 'rgba(239, 68, 68, 0.08)',
  recordingGlowStrong: 'rgba(239, 68, 68, 0.05)',
  recordingBorder: 'rgba(239, 68, 68, 0.2)',
  success: '#10B981',
  successGlow: 'rgba(16, 185, 129, 0.08)',
};

export function CoughRecorder({ onRecordingComplete }: CoughRecorderProps) {
  const colors = useTheme();
  const {
    isRecording,
    recordingUri,
    isPlaying,
    permissionStatus,
    duration,
    requestPermission,
    startRecording,
    stopRecording,
    startPlayback,
    stopPlayback,
    clearRecording,
  } = useAudioRecorder();

  // Helper to format duration in MM:SS.S
  const formatDuration = (ms: number) => {
    const totalSeconds = ms / 1000;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);
    const tenths = Math.floor((ms % 1000) / 100);

    const minStr = minutes.toString().padStart(2, '0');
    const secStr = seconds.toString().padStart(2, '0');

    return `${minStr}:${secStr}.${tenths}`;
  };

  const handleStopRecording = async () => {
    const uri = await stopRecording();
    onRecordingComplete(uri);
  };

  const handleReset = async () => {
    await clearRecording();
    onRecordingComplete(null);
  };

  // 1. Permission Denied View
  if (permissionStatus === 'denied') {
    return (
      <Card style={styles.card} shadow={true} bordered={true}>
        <View style={styles.centerContainer}>
          <Text style={[styles.errorTitle, { color: SEMANTIC.recording }]}>Microphone Access Required</Text>
          <Text style={[styles.errorDescription, { color: colors.textSecondary }]}>
            We need access to your microphone to record and analyze your cough sound. Please enable it in system settings.
          </Text>
          <Button
            title="Grant Permission"
            onPress={requestPermission}
            variant="primary"
            size="medium"
          />
        </View>
      </Card>
    );
  }

  const badgeStyle = isRecording
    ? { backgroundColor: SEMANTIC.recordingGlow }
    : recordingUri
    ? { backgroundColor: SEMANTIC.successGlow }
    : { backgroundColor: colors.primaryGlow };

  const badgeTextStyle = isRecording
    ? { color: SEMANTIC.recording }
    : recordingUri
    ? { color: SEMANTIC.success }
    : { color: colors.primary };

  const pulseCircleStyle = isRecording
    ? { backgroundColor: SEMANTIC.recordingGlowStrong, borderColor: SEMANTIC.recordingBorder }
    : { backgroundColor: colors.primaryGlow, borderColor: colors.primaryGlow };

  return (
    <Card style={styles.card} shadow={true} bordered={true}>
      <View style={styles.container}>
        {/* Main Status Badge */}
        <View style={[styles.statusBadge, badgeStyle]}>
          <Text style={[styles.statusBadgeText, badgeTextStyle]}>
            {isRecording ? 'RECORDING' : recordingUri ? 'READY FOR ANALYSIS' : 'READY TO RECORD'}
          </Text>
        </View>

        {/* Visualizer Display Area */}
        <View style={styles.displayArea}>
          {isRecording ? (
            // Recording State: Pulsing / Glowing Waveform
            <View style={styles.visualContainer}>
              <View style={[styles.pulseCircle, pulseCircleStyle]}>
                <MicIcon color={SEMANTIC.recording} size={40} />
              </View>
              <Text style={[styles.timerText, { color: colors.text }]}>{formatDuration(duration)}</Text>
              <Text style={[styles.helperText, { color: colors.textSecondary }]}>Cough naturally now...</Text>
            </View>
          ) : recordingUri ? (
            // Recorded State: Playback Controls
            <View style={styles.visualContainer}>
              <View style={[styles.pulseCircle, pulseCircleStyle]}>
                <MicIcon color={SEMANTIC.success} size={40} />
              </View>
              <Text style={[styles.timerText, { color: colors.text }]}>{formatDuration(duration)}</Text>
              <Text style={[styles.helperText, { color: colors.textSecondary }]}>Audio captured successfully</Text>
            </View>
          ) : (
            // Idle State: Prompt user
            <View style={styles.visualContainer}>
              <View style={[styles.pulseCircle, pulseCircleStyle]}>
                <MicIcon color={colors.primary} size={40} />
              </View>
              <Text style={[styles.timerText, { color: colors.text }]}>00:00.0</Text>
              <Text style={[styles.helperText, { color: colors.textSecondary }]}>Position microphone 1 foot away</Text>
            </View>
          )}
        </View>

        {/* Sound Wave Animation Visual representation */}
        {isRecording && (
          <View style={styles.waveContainer}>
            <View style={[styles.waveBar, styles.waveBarShort]} />
            <View style={[styles.waveBar, styles.waveBarMedium]} />
            <View style={[styles.waveBar, styles.waveBarTall]} />
            <View style={[styles.waveBar, styles.waveBarMedium]} />
            <View style={[styles.waveBar, styles.waveBarShort]} />
          </View>
        )}

        {/* Control Button Actions */}
        <View style={styles.controlsRow}>
          {!isRecording && !recordingUri ? (
            // Idle Controls
            <Button
              title="Start Recording"
              onPress={startRecording}
              variant="primary"
              size="large"
              icon={<MicIcon color={colors.background} size={16} />}
              style={styles.controlBtn}
            />
          ) : isRecording ? (
            // Recording Controls
            <Button
              title="Stop & Save"
              onPress={handleStopRecording}
              variant="primary"
              size="large"
              style={[styles.controlBtn, { backgroundColor: SEMANTIC.recording }]}
            />
          ) : (
            // Recorded Controls: Playback & Discard
            <View style={styles.recordedControls}>
              <Button
                title={isPlaying ? 'Pause' : 'Play Preview'}
                onPress={isPlaying ? stopPlayback : startPlayback}
                variant="outline"
                size="medium"
                icon={isPlaying ? null : <HistoryIcon color={colors.primary} />}
                style={styles.playbackBtn}
              />
              <Button
                title="Discard"
                onPress={handleReset}
                variant="ghost"
                size="medium"
                textStyle={{ color: SEMANTIC.recording }}
                style={styles.discardBtn}
              />
            </View>
          )}
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 480,
    alignItems: 'center',
    paddingVertical: Spacing.four,
    marginBottom: Spacing.four,
  },
  container: {
    alignItems: 'center',
    width: '100%',
  },
  centerContainer: {
    alignItems: 'center',
    padding: Spacing.three,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: Spacing.two,
  },
  errorDescription: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.four,
  },
  statusBadge: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 4,
    borderRadius: 99,
    marginBottom: Spacing.three,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  displayArea: {
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  visualContainer: {
    alignItems: 'center',
  },
  pulseCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.three,
  },
  timerText: {
    fontSize: 36,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    marginBottom: 4,
  },
  helperText: {
    fontSize: 13,
  },
  waveContainer: {
    flexDirection: 'row',
    height: 30,
    alignItems: 'center',
    gap: 4,
    marginVertical: Spacing.two,
  },
  waveBar: {
    width: 3,
    backgroundColor: '#EF4444',
    borderRadius: 1.5,
  },
  waveBarShort: {
    height: 8,
  },
  waveBarMedium: {
    height: 18,
  },
  waveBarTall: {
    height: 28,
  },
  controlsRow: {
    width: '100%',
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.three,
  },
  controlBtn: {
    width: '100%',
  },
  recordedControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: Spacing.two,
  },
  playbackBtn: {
    flex: 2,
  },
  discardBtn: {
    flex: 1,
  },
});