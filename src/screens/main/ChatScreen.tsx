import React, { useState, useRef, useCallback, memo } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ListRenderItem,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useChat, DisplayMessage } from '../../hooks/useChat';
import { ChatBubble } from '../../components/ChatBubble';
import { Colors } from '../../theme/colors';
import { TextPreset } from '../../theme/typography';
import { Spacing, Radius, Height } from '../../theme/spacing';

// Extracted outside component so reference is stable — per list-performance-function-references rule
const keyExtractor = (item: DisplayMessage) => item.id;

// Extracted renderItem as a memo component to avoid inline re-renders — per list-performance-item-memo rule
const RenderMessage = memo(function RenderMessage({ item }: { item: DisplayMessage }) {
  return <ChatBubble message={item} />;
});

const renderItem: ListRenderItem<DisplayMessage> = ({ item }) => (
  <RenderMessage item={item} />
);

export function ChatScreen() {
  const { messages, sendMessage, sending } = useChat();
  const [input, setInput] = useState('');
  const listRef = useRef<FlatList<DisplayMessage>>(null);

  const handleSend = useCallback(() => {
    if (!input.trim() || sending) return;
    const text = input;
    setInput('');
    sendMessage(text);
  }, [input, sending, sendMessage]);

  const handleSubmitEditing = useCallback(() => {
    handleSend();
  }, [handleSend]);

  const handleContentSizeChange = useCallback(() => {
    if (messages.length > 0) {
      listRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages.length]);

  const isSendDisabled = !input.trim() || sending;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={[TextPreset.display5, styles.heading]}>AI Coach</Text>
        <Text style={[TextPreset.caption, styles.subtitle]}>
          Powered by physiological reasoning
        </Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        {messages.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <Ionicons name="chatbubbles-outline" size={40} color={Colors.text.muted} />
            </View>
            <Text style={[TextPreset.heading3, styles.emptyTitle]}>
              Your AI Coach
            </Text>
            <Text style={[TextPreset.bodyM, styles.emptyText]}>
              Ask me anything — plan your week, check your calories, or ask why progress has stalled.
            </Text>
            <View style={styles.promptsRow}>
              <Text style={[TextPreset.caption, styles.promptChip]}>
                Plan my next 3 days
              </Text>
              <Text style={[TextPreset.caption, styles.promptChip]}>
                Why am I not losing weight?
              </Text>
              <Text style={[TextPreset.caption, styles.promptChip]}>
                Set a rest day tomorrow
              </Text>
            </View>
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            onContentSizeChange={handleContentSizeChange}
            showsVerticalScrollIndicator={false}
          />
        )}

        {sending ? (
          <View style={styles.typingIndicator}>
            <ActivityIndicator size="small" color={Colors.ui.primary} />
            <Text style={[TextPreset.caption, styles.typingText]}>
              Coach is thinking...
            </Text>
          </View>
        ) : null}

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Ask your AI coach..."
            placeholderTextColor={Colors.text.placeholder}
            multiline
            onSubmitEditing={handleSubmitEditing}
            returnKeyType="send"
            blurOnSubmit={false}
          />
          <Pressable
            style={[styles.sendBtn, isSendDisabled ? styles.sendBtnDisabled : null]}
            onPress={handleSend}
            disabled={isSendDisabled}
          >
            <Ionicons name="arrow-up" size={20} color={Colors.text.inverse} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.screen,
  },
  flex: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[2],
    paddingBottom: Spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
    backgroundColor: Colors.background.card,
  },
  heading: {
    color: Colors.text.heading,
  },
  subtitle: {
    color: Colors.text.muted,
    marginTop: 2,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing[8],
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.background.input,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing[4],
  },
  emptyTitle: {
    color: Colors.text.heading,
    marginBottom: Spacing[2],
  },
  emptyText: {
    color: Colors.text.muted,
    textAlign: 'center',
    marginBottom: Spacing[5],
  },
  promptsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing[2],
  },
  promptChip: {
    color: Colors.text.body,
    backgroundColor: Colors.background.card,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing[3],
    paddingVertical: Spacing[2],
    borderWidth: 1,
    borderColor: Colors.border.default,
    overflow: 'hidden',
  },
  list: {
    padding: Spacing[4],
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
    paddingHorizontal: Spacing[4],
    paddingBottom: Spacing[2],
  },
  typingText: {
    color: Colors.text.muted,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: Spacing[3],
    gap: Spacing[2],
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
    backgroundColor: Colors.background.card,
  },
  input: {
    flex: 1,
    ...TextPreset.bodyM,
    color: Colors.text.body,
    backgroundColor: Colors.background.input,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[3],
    maxHeight: 100,
  },
  sendBtn: {
    width: Height.buttonMedium,
    height: Height.buttonMedium,
    borderRadius: Radius.pill,
    backgroundColor: Colors.ui.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.4,
  },
});
