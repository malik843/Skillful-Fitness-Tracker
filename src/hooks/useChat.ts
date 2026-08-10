import { useState, useCallback } from 'react';
import { useUser } from '../context/UserContext';
import { buildContextPayload } from '../services/contextBuilder';
import { sendChatMessage, ChatMessage } from '../services/aiClient';
import { dispatchFunctionCall, DispatchResult } from '../services/functionDispatcher';

export interface DisplayMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  functionResult?: DispatchResult & { functionName: string };
}

export function useChat() {
  const { state: { user } } = useUser();
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [sending, setSending] = useState(false);

  const sendMessage = useCallback(async (text: string) => {
    if (!user?.user_id || !text.trim()) return;

    const userMessage: DisplayMessage = {
      id: generateId(),
      role: 'user',
      content: text,
    };
    setMessages((prev) => [...prev, userMessage]);
    setSending(true);

    try {
      // Build fresh context every message — always reflects current state
      const context = await buildContextPayload();

      // Build conversation history from current messages (before adding the new one)
      // We read messages via functional updater to avoid stale closure
      const history: ChatMessage[] = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await sendChatMessage(text, context, history);

      if (response.function_call) {
        const result = await dispatchFunctionCall(response.function_call, user.user_id);

        const assistantMessage: DisplayMessage = {
          id: generateId(),
          role: 'assistant',
          content: response.reply ?? result.message,
          functionResult: { ...result, functionName: response.function_call.name },
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        const assistantMessage: DisplayMessage = {
          id: generateId(),
          role: 'assistant',
          content: response.reply ?? 'Sorry, I had trouble responding.',
        };
        setMessages((prev) => [...prev, assistantMessage]);
      }
    } catch (error) {
      const isRateLimited = error instanceof Error && error.message === 'RATE_LIMITED';
      const errorMessage: DisplayMessage = {
        id: generateId(),
        role: 'assistant',
        content: isRateLimited
          ? "I'm getting a lot of requests right now — give me about a minute and try again."
          : 'Something went wrong reaching your AI coach. Please try again.',
      };
      setMessages((prev) => [...prev, errorMessage]);
      console.error('Chat error:', error);
    } finally {
      setSending(false);
    }
  }, [user, messages]);

  return { messages, sendMessage, sending };
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
