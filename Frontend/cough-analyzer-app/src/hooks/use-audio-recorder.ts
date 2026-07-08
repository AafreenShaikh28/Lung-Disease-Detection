import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorderState,
  useAudioRecorder as useExpoAudioRecorder,
} from 'expo-audio';
import { useEffect, useState } from 'react';

export type PermissionStatus = 'granted' | 'denied' | 'undetermined';

export function useAudioRecorder() {
  const recorder = useExpoAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder, 100); // poll every 100ms, like the old timer

  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>('undetermined');

  // useAudioPlayer/useAudioPlayerStatus manage native lifecycle automatically —
  // no manual unloadAsync/cleanup needed like the old expo-av Sound ref.
  const player = useAudioPlayer(recordingUri ?? undefined);
  const playerStatus = useAudioPlayerStatus(player);

  // Check permissions on mount
  useEffect(() => {
    async function checkPermissions() {
      try {
        const status = await AudioModule.getRecordingPermissionsAsync();
        setPermissionStatus(status.status as PermissionStatus);
      } catch (error) {
        console.error('Failed to get mic permissions:', error);
      }
    }
    checkPermissions();
  }, []);

  const requestPermission = async () => {
    try {
      const status = await AudioModule.requestRecordingPermissionsAsync();
      setPermissionStatus(status.status as PermissionStatus);
      return status.granted;
    } catch (error) {
      console.error('Error requesting microphone permissions:', error);
      setPermissionStatus('denied');
      return false;
    }
  };

  const startRecording = async () => {
    try {
      // 1. Ensure permission is granted
      let granted = permissionStatus === 'granted';
      if (!granted) {
        granted = await requestPermission();
      }
      if (!granted) {
        throw new Error('Microphone permission not granted');
      }

      // 2. Prepare audio mode for recording
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      // 3. Clear any previous recording
      setRecordingUri(null);

      // 4. Prepare and start the recorder
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch (error) {
      console.error('Failed to start recording:', error);
    }
  };

  const stopRecording = async () => {
    if (!recorderState.isRecording) return null;

    try {
      await recorder.stop();
      const uri = recorder.uri;
      setRecordingUri(uri);

      // Reset audio mode to default (allows playback on speaker)
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });

      return uri;
    } catch (error) {
      console.error('Failed to stop recording:', error);
      return null;
    }
  };

  const startPlayback = async () => {
    if (!recordingUri) return;

    try {
      player.seekTo(0);
      player.play();
    } catch (error) {
      console.error('Failed to start playback:', error);
    }
  };

  const stopPlayback = async () => {
    try {
      player.pause();
      player.seekTo(0);
    } catch (error) {
      console.error('Failed to stop playback:', error);
    }
  };

  const clearRecording = async () => {
    player.pause();
    setRecordingUri(null);
  };

  return {
    isRecording: recorderState.isRecording,
    recordingUri,
    isPlaying: playerStatus.playing,
    permissionStatus,
    duration: recorderState.durationMillis ?? 0,
    requestPermission,
    startRecording,
    stopRecording,
    startPlayback,
    stopPlayback,
    clearRecording,
  };
}