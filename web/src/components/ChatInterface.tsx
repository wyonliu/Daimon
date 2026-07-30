'use client';

import { useState, useRef, useEffect } from 'react';
import { canUseChatTurn, useChatTurn, getChatQuota } from '@/lib/subscription';
import ChatPaywall from './ChatPaywall';
import { getAnonymousId, track } from '@/lib/analytics';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatInterfaceProps {
  baziText: string;
  zodiacText: string;
  initialReading: string;
  locale?: string;
  onReadingUpdate?: (text: string) => void;
  disableChat?: boolean;
}

// Markdown renderer with support for headers, lists, bold, italic, blockquotes, numbered lists
function renderMarkdown(text: string): string {
  // Escape HTML entities first
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Inline formatting
  html = html
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');

  // Process line by line for block elements
  const lines = html.split('\n');
  const result: string[] = [];
  let inUl = false;
  let inOl = false;

  for (const line of lines) {
    const trimmed = line.trim();

    // Headers
    if (trimmed.startsWith('### ')) {
      if (inUl) { result.push('</ul>'); inUl = false; }
      if (inOl) { result.push('</ol>'); inOl = false; }
      result.push(`<h3>${trimmed.slice(4)}</h3>`);
    } else if (trimmed.startsWith('## ')) {
      if (inUl) { result.push('</ul>'); inUl = false; }
      if (inOl) { result.push('</ol>'); inOl = false; }
      result.push(`<h2>${trimmed.slice(3)}</h2>`);
    } else if (trimmed.startsWith('# ')) {
      if (inUl) { result.push('</ul>'); inUl = false; }
      if (inOl) { result.push('</ol>'); inOl = false; }
      result.push(`<h1>${trimmed.slice(2)}</h1>`);
    }
    // Unordered list
    else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      if (inOl) { result.push('</ol>'); inOl = false; }
      if (!inUl) { result.push('<ul>'); inUl = true; }
      result.push(`<li>${trimmed.slice(2)}</li>`);
    }
    // Ordered list
    else if (/^\d+\.\s/.test(trimmed)) {
      if (inUl) { result.push('</ul>'); inUl = false; }
      if (!inOl) { result.push('<ol>'); inOl = true; }
      result.push(`<li>${trimmed.replace(/^\d+\.\s/, '')}</li>`);
    }
    // Blockquote
    else if (trimmed.startsWith('&gt; ')) {
      if (inUl) { result.push('</ul>'); inUl = false; }
      if (inOl) { result.push('</ol>'); inOl = false; }
      result.push(`<blockquote>${trimmed.slice(5)}</blockquote>`);
    }
    // Horizontal rule
    else if (trimmed === '---' || trimmed === '***') {
      if (inUl) { result.push('</ul>'); inUl = false; }
      if (inOl) { result.push('</ol>'); inOl = false; }
      result.push('<hr/>');
    }
    // Empty line = paragraph break
    else if (trimmed === '') {
      if (inUl) { result.push('</ul>'); inUl = false; }
      if (inOl) { result.push('</ol>'); inOl = false; }
      result.push('<br/>');
    }
    // Normal text
    else {
      if (inUl) { result.push('</ul>'); inUl = false; }
      if (inOl) { result.push('</ol>'); inOl = false; }
      result.push(`<p>${trimmed}</p>`);
    }
  }
  if (inUl) result.push('</ul>');
  if (inOl) result.push('</ol>');

  return result.join('');
}

// djb2 hash → short alphanumeric — used to key chat history per chart
function chartHashKey(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return `daimon_chat_${Math.abs(h).toString(36)}`;
}

export default function ChatInterface({ baziText, zodiacText, initialReading, locale = 'zh-TW', onReadingUpdate, disableChat }: ChatInterfaceProps) {
  const storageKey = chartHashKey(baziText);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: initialReading },
  ]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [chatBlocked, setChatBlocked] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState('');
  const [calibrated, setCalibrated] = useState(false);
  const [quota, setQuota] = useState({ freeLeftToday: 3, packLeft: 0, total: 3, unlimited: false, maxFreePerDay: 3 });
  const [hydrated, setHydrated] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Restore prior chat + pending question for this chart (post-payment continuity)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as { messages?: Message[]; pendingQuestion?: string };
        if (parsed.messages && parsed.messages.length > 1) {
          // Keep the latest (possibly streamed) initialReading, then restore user/assistant turns
          setMessages([{ role: 'assistant', content: initialReading }, ...parsed.messages.slice(1)]);
        }
        if (parsed.pendingQuestion) {
          setInput(parsed.pendingQuestion);
        }
      }
    } catch {
      // Corrupt storage — ignore
    }
    setHydrated(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  // Sync messages[0] with the latest initialReading prop while no user message exists
  useEffect(() => {
    setMessages(prev => {
      if (prev.length <= 1) {
        return [{ role: 'assistant', content: initialReading }];
      }
      // initialReading streamed in late but user already chatted — refresh anchor only
      if (prev[0].role === 'assistant' && prev[0].content !== initialReading && prev[0].content.length < initialReading.length) {
        return [{ role: 'assistant', content: initialReading }, ...prev.slice(1)];
      }
      return prev;
    });
  }, [initialReading]);

  // Persist chat + pending question once hydrated
  useEffect(() => {
    if (typeof window === 'undefined' || !hydrated) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ messages, pendingQuestion }));
    } catch {
      // Storage full — drop silently
    }
  }, [messages, pendingQuestion, storageKey, hydrated]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Hydrate quota on mount and after each turn
  useEffect(() => {
    setQuota(getChatQuota());
  }, [messages.length]);

  const quickQuestions = [
    { label: '工作方式', text: '請只用工作中的可觀察行為校準這三條假設，分別說明支持證據、反例和你需要問我的一個問題。' },
    { label: '關係分歧', text: '請把命盤信號轉成關係分歧時的三個具體行為假設，不預測關係結果，並逐條讓我校準。' },
    { label: '矛盾信號', text: '這張盤裡哪兩組信號互相拉扯？分別在什麼條件下更可能出現？' },
    { label: '核對口徑', text: '請核對本次出生時間、真太陽時、換日流派和邊界風險，告訴我哪些輸入可能改變四柱。' },
    { label: '七天實驗', text: '請選證據最強的一條假設，設計一個每天不超過2分鐘的七天驗證記錄。' },
    { label: '證據最弱', text: '請指出當前報告中證據最弱、最容易產生巴納姆效應的三句話，並改寫成可驗證問題。' },
  ];

  const calibrate = (result: 'match' | 'partial' | 'miss') => {
    if (calibrated || isStreaming) return;
    setCalibrated(true);
    trackCalibration(result);
    const prompts = {
      match: '整體很像。不要繼續誇我，請把證據最強的一條收窄到兩個具體場景，並主動指出一個可能誤判。',
      partial: '只有一半像。請停止擴展結論，把三條假設逐條拆開；每次只問我一個最近發生的具體例子，再根據答案修正。',
      miss: '整體不像。請廢棄當前人格判斷，先檢查出生時間口徑和流派性字段，再用最多三個關於真實行為的問題重新校準；不要為原結論辯護。',
    };
    void sendMessage(prompts[result]);
  };

  const trackCalibration = (result: 'match' | 'partial' | 'miss') => {
    try {
      const key = 'daimon_reading_calibration_v1';
      const previous = JSON.parse(localStorage.getItem(key) || '[]') as unknown[];
      localStorage.setItem(key, JSON.stringify([...previous.slice(-49), { result, at: new Date().toISOString(), chart: storageKey }]));
    } catch {
      // Local calibration history is optional.
    }
    track('reading_calibrated', { result });
    void fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        anonymousId: getAnonymousId(),
        category: 'reading',
        rating: result === 'match' ? 5 : result === 'partial' ? 3 : 1,
        message: `首轮解读校准：${result}`,
        path: window.location.pathname,
      }),
    }).catch(() => undefined);
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || isStreaming) return;

    // Sunk-cost paywall: free users get 3 chat turns per day, then must pay
    if (!canUseChatTurn()) {
      setPendingQuestion(text.trim());
      setChatBlocked(true);
      // Keep input filled so they can resume after upgrade
      setInput(text);
      return;
    }

    const userMessage: Message = { role: 'user', content: text.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsStreaming(true);
    useChatTurn();
    setQuota(getChatQuota());

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          baziText,
          zodiacText,
          isInitial: false,
          locale,
        }),
      });

      if (!response.ok) throw new Error('Chat request failed');

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No reader');

      const decoder = new TextDecoder();
      let assistantText = '';

      setMessages([...newMessages, { role: 'assistant', content: '' }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              if (parsed.text) {
                assistantText += parsed.text;
                setMessages([...newMessages, { role: 'assistant', content: assistantText }]);
              }
            } catch {
              // Skip malformed JSON
            }
          }
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages([
        ...newMessages,
        { role: 'assistant', content: '抱歉，遇到了一些問題。請再試一次。' },
      ]);
    } finally {
      setIsStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto pb-4 scroll-smooth">
        {messages.map((msg, i) => (
          <div key={i}>
          {i > 0 && <div className="msg-separator my-5" />}
          <div className={`msg-slide-in ${msg.role === 'user' ? 'flex justify-end' : ''}`}>
            {msg.role === 'assistant' ? (
              <div className="space-y-1">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-gold-500 via-gold-400 to-gold-700 flex items-center justify-center text-[10px] text-void font-bold flex-shrink-0 avatar-daimon shadow-[0_0_8px_rgba(200,169,110,0.25)]">
                    D
                  </div>
                  <span className="text-xs text-gold-500/70">Daimon</span>
                </div>
                <div
                  className="chat-content text-sm text-gray-300 leading-relaxed pl-8"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }}
                />
              </div>
            ) : (
              <div className="max-w-[85%] sm:max-w-[80%] bg-gold-500/10 border border-gold-500/20 rounded-2xl rounded-br-md px-4 py-3">
                <p className="text-sm text-gray-200">{msg.content}</p>
              </div>
            )}
          </div>
          </div>
        ))}

        {isStreaming && messages[messages.length - 1]?.content === '' && (
          <div className="flex items-center gap-2 text-gray-500 msg-slide-in">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-gold-500 to-gold-700 flex items-center justify-center text-xs text-void font-bold flex-shrink-0">
              D
            </div>
            <div className="flex items-center gap-1.5 bg-white/[0.03] rounded-full px-3 py-2">
              <span className="typing-dot w-1.5 h-1.5 bg-gold-500 rounded-full inline-block"></span>
              <span className="typing-dot w-1.5 h-1.5 bg-gold-500 rounded-full inline-block"></span>
              <span className="typing-dot w-1.5 h-1.5 bg-gold-500 rounded-full inline-block"></span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Post-reading CTA */}
      {messages.length === 1 && !disableChat && (
        <div className="px-4 py-3 space-y-2 border-t border-gray-800/30">
          <p className="text-xs text-gray-400 text-center mb-2">先別接受結論：這份首輪解讀有多像你？</p>
          <div className="grid grid-cols-3 gap-2">
            <button onClick={() => calibrate('miss')} className="rounded-lg border border-gray-700 py-2.5 text-xs text-gray-400 hover:border-red-400/30 hover:text-red-300">不像</button>
            <button onClick={() => calibrate('partial')} className="rounded-lg border border-gray-700 py-2.5 text-xs text-gray-400 hover:border-gold-500/30 hover:text-gold-500">一半</button>
            <button onClick={() => calibrate('match')} className="rounded-lg border border-gold-500/25 bg-gold-500/[0.06] py-2.5 text-xs text-gold-500">很像</button>
          </div>
          <p className="text-center text-[10px] leading-relaxed text-gray-600">你的回答會立即改變下一輪提問；「不像」不會被當成你的問題。</p>
        </div>
      )}

      {/* Quick Questions */}
      {messages.length <= 1 && !disableChat && (
        <div className="mb-4">
          <p className="text-xs text-gray-500 mb-2.5">用證據繼續核對：</p>
          <div className="flex flex-wrap gap-2">
            {quickQuestions.map((q) => (
              <button
                key={q.label}
                onClick={() => sendMessage(q.text)}
                disabled={isStreaming}
                className="text-xs px-3.5 py-2 rounded-full border border-gray-700 text-gray-400 hover:border-gold-500/50 hover:text-gold-500 hover:bg-gold-500/5 transition-all duration-200 disabled:opacity-40 press-effect"
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sunk-cost ChatPaywall — blocks further sends once free quota burned */}
      {chatBlocked && !disableChat && (
        <ChatPaywall pendingQuestion={pendingQuestion} turnsSpent={quota.maxFreePerDay} />
      )}

      {/* Quota meter — only shown for free users mid-conversation */}
      {!disableChat && !chatBlocked && !quota.unlimited && messages.length > 1 && quota.total <= 2 && (
        <div className="text-center mb-2">
          <p className="text-[11px] text-gold-500/70">
            {quota.packLeft > 0
              ? `對話包剩 ${quota.packLeft} 次 · 今日免費 ${quota.freeLeftToday} 次`
              : `今日免費對話剩 ${quota.freeLeftToday}/${quota.maxFreePerDay} 次`}
          </p>
        </div>
      )}

      {/* Input */}
      {!disableChat && !chatBlocked && <div className="border-t border-gray-800 pt-4 safe-bottom">
        <div className="flex gap-2 sm:gap-3 items-end">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="詢問關於你的命盤..."
            rows={1}
            className="flex-1 bg-void-lighter border border-gray-700 rounded-xl px-4 py-3 text-sm text-gray-200 placeholder-gray-600 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500/30 resize-none transition-all duration-200 input-glow"
            style={{ minHeight: '44px', maxHeight: '120px' }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = 'auto';
              target.style.height = Math.min(target.scrollHeight, 120) + 'px';
            }}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isStreaming}
            className="flex-shrink-0 w-11 h-11 flex items-center justify-center rounded-xl bg-gold-500 text-void font-semibold hover:bg-gold-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 press-effect"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>}
    </div>
  );
}
