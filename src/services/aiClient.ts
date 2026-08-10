import Constants from 'expo-constants';
import { ContextPayload } from './contextBuilder';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface FunctionCallResult {
  name: string;
  arguments: Record<string, unknown>;
}

export interface ChatResponse {
  reply: string | null;
  function_call: FunctionCallResult | null;
}

/**
 * Sends a message to the Vercel proxy, which forwards it to Groq (Llama 3.3 70b).
 * The proxy holds the Groq API key — this client never sees it.
 */
export async function sendChatMessage(
  message: string,
  context: ContextPayload,
  history: ChatMessage[]
): Promise<ChatResponse> {
  const proxyUrl = Constants.expoConfig?.extra?.aiProxyUrl as string | undefined;
  if (!proxyUrl) {
    throw new Error('AI_PROXY_URL is not set. Check .env and app.config.js.');
  }

  const response = await fetch(`${proxyUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      context,
      conversation_history: history,
    }),
  });

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('RATE_LIMITED');
    }
    throw new Error(`AI proxy request failed: ${response.status}`);
  }

  return response.json() as Promise<ChatResponse>;
}
