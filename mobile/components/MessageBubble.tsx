import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

interface MessageBubbleProps {
  text: string;
  isSender: boolean;
  timestamp: string;
  mediaUrl?: string;
  messageType?: 'text' | 'image' | 'video' | 'audio';
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  text,
  isSender,
  timestamp,
  mediaUrl,
  messageType = 'text',
}) => {
  return (
    <View
      style={[
        styles.container,
        isSender ? styles.senderContainer : styles.receiverContainer,
      ]}
    >
      <View
        style={[
          styles.bubbleView,
          isSender ? styles.senderBubble : styles.receiverBubble,
        ]}
      >
        {messageType === 'image' && mediaUrl ? (
          <Image source={{ uri: mediaUrl }} style={styles.image} />
        ) : messageType === 'audio' ? (
          <Text style={styles.audioText}>🔊 Голосовое сообщение</Text>
        ) : (
          <Text style={[
            styles.text,
            isSender ? styles.senderText : styles.receiverText,
          ]}>
            {text}
          </Text>
        )}
      </View>
      <Text style={styles.timestamp}>{timestamp}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    marginVertical: 5,
    marginHorizontal: 10,
  },
  senderContainer: {
    alignItems: 'flex-end',
  },
  receiverContainer: {
    alignItems: 'flex-start',
  },
  bubbleView: {
    maxWidth: '80%',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  senderBubble: {
    backgroundColor: '#007AFF',
    borderBottomRightRadius: 2,
  },
  receiverBubble: {
    backgroundColor: '#E5E5EA',
    borderBottomLeftRadius: 2,
  },
  text: {
    fontSize: 16,
    lineHeight: 24,
  },
  senderText: {
    color: '#FFFFFF',
  },
  receiverText: {
    color: '#000000',
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 12,
  },
  audioText: {
    color: '#FFFFFF',
    fontSize: 14,
  },
  timestamp: {
    fontSize: 12,
    color: '#999999',
    marginTop: 4,
  },
});