import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';
import { TextPreset } from '../theme/typography';
import { Spacing, Radius } from '../theme/spacing';
import { DisplayMessage } from '../hooks/useChat';
import { FunctionCallCard } from './FunctionCallCard';

interface Props {
  message: DisplayMessage;
}

export const ChatBubble = memo(function ChatBubble({ message }: Props) {
  const isUser = message.role === 'user';

  return (
    <View style={[styles.row, isUser ? styles.rowUser : styles.rowAI]}>
      <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAI]}>
        <Text style={[
          TextPreset.bodyM,
          { color: isUser ? Colors.text.inverse : Colors.text.body },
        ]}>
          {message.content}
        </Text>
      </View>
      {message.functionResult ? (
        <FunctionCallCard result={message.functionResult} />
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    marginBottom: Spacing[3],
    alignItems: 'flex-start',
  },
  rowUser: {
    alignItems: 'flex-end',
  },
  rowAI: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '85%',
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[3],
  },
  bubbleUser: {
    backgroundColor: Colors.ui.primary,
    borderBottomRightRadius: Radius.sm,
  },
  bubbleAI: {
    backgroundColor: Colors.background.card,
    borderBottomLeftRadius: Radius.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
});
