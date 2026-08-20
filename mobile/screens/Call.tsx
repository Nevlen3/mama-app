import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';

interface CallScreenProps {
  route: any;
  navigation: any;
}

export const CallScreen: React.FC<CallScreenProps> = ({ route, navigation }) => {
  const { contactName, callType, callId } = route.params;
  const [callDuration, setCallDuration] = useState(0);
  const [isCallActive, setIsCallActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const startTimer = () => {
    setIsCallActive(true);
    timerRef.current = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setIsCallActive(false);
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      {/* Video/Audio preview area */}
      <View style={styles.previewArea}>
        <Text style={styles.contactName}>{contactName}</Text>
        {isCallActive && (
          <Text style={styles.duration}>{formatTime(callDuration)}</Text>
        )}
        {!isCallActive && (
          <TouchableOpacity
            style={styles.answerArea}
            onPress={startTimer}
          >
            <Text style={styles.answerText}>Принять</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlButton, isMuted && styles.controlButtonActive]}
          onPress={() => setIsMuted(!isMuted)}
        >
          <Text style={styles.controlIcon}>{isMuted ? '🔇' : '🔊'}</Text>
          <Text style={styles.controlLabel}>{isMuted ? 'Без звука' : 'Звук'}</Text>
        </TouchableOpacity>

        {callType === 'video' && (
          <TouchableOpacity style={styles.controlButton}>
            <Text style={styles.controlIcon}>📷</Text>
            <Text style={styles.controlLabel}>Камера</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.controlButton}>
          <Text style={styles.controlIcon}>💬</Text>
          <Text style={styles.controlLabel}>Сообщение</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlButton, styles.endCallButton]}
          onPress={handleEndCall}
        >
          <Text style={styles.controlIcon}>☎️</Text>
          <Text style={styles.controlLabel}>Завершить</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'space-between',
  },
  previewArea: {
    flex: 1,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  contactName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 16,
  },
  duration: {
    fontSize: 48,
    fontWeight: '600',
    color: '#007AFF',
    marginTop: 16,
  },
  answerArea: {
    marginTop: 32,
    backgroundColor: '#31A24C',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 10,
  },
  answerText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  controlButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F2F2F7',
  },
  controlButtonActive: {
    backgroundColor: '#007AFF',
  },
  endCallButton: {
    backgroundColor: '#FF3B30',
  },
  controlIcon: {
    fontSize: 24,
  },
  controlLabel: {
    fontSize: 10,
    color: '#000000',
    marginTop: 4,
  },
});
