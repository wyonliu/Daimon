'use client';

import { useState, useRef, useEffect } from 'react';
import { canUseChatTurn, useChatTurn, getChatQuota } from '@/lib/subscription';
import { syncServerEntitlements } from '@/lib/entitlements-client';
import { fetchCreditsState, notifyWalletUpdated, WALLET_UPDATED_EVENT } from '@/lib/credits-client';
import ChatPaywall from './ChatPaywall';
import { getAnonymousId, track } from '@/lib/analytics';
import { getRecentEntries } from '@/lib/ritual';
import { buildClientSoulMemoryContext, recordSoulMemory } from '@/lib/soul-memory';
import { generateQuoteCard, shareOrDownloadCanvas } from '@/lib/share-image';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

import { StoredBlindVerdict } from './PastBlindTestDeck';

interface ChatInterfaceProps {
  baziText: string;
  zodiacText: string;
  evidencePromptBlock?: string;
  blindTestVerdicts?: StoredBlindVerdict[];
  voiceTone?: 'sanctuary' | 'uncut';
  guardianName?: string;
  userName?: string;
  initialReading: string;
  locale?: string;
  onReadingUpdate?: (text: string) => void;
  disableChat?: boolean;
  pendingYearPrompt?: string | null;
  onClearPendingPrompt?: () => void;
}

function renderMarkdown(text: string): string {
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  html = html
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');

  const lines = html.split('\n');
  const result: string[] = [];
  let inUl = false;
  let inOl = false;

  for (const line of lines) {
    const trimmed = line.trim();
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
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      if (inOl) { result.push('</ol>'); inOl = false; }
      if (!inUl) { result.push('<ul>'); inUl = true; }
      result.push(`<li>${trimmed.slice(2)}</li>`);
    } else if (/^\d+\.\s/.test(trimmed)) {
      if (inUl) { result.push('</ul>'); inUl = false; }
      if (!inOl) { result.push('<ol>'); inOl = true; }
      result.push(`<li>${trimmed.replace(/^\d+\.\s/, '')}</li>`);
    } else if (trimmed.startsWith('&gt; ')) {
      if (inUl) { result.push('</ul>'); inUl = false; }
      if (inOl) { result.push('</ol>'); inOl = false; }
      result.push(`<blockquote>${trimmed.slice(5)}</blockquote>`);
    } else if (trimmed === '---' || trimmed === '***') {
      if (inUl) { result.push('</ul>'); inUl = false; }
      if (inOl) { result.push('</ol>'); inOl = false; }
      result.push('<div class="divider-gold my-4"></div>');
    } else if (trimmed === '') {
      if (inUl) { result.push('</ul>'); inUl = false; }
      if (inOl) { result.push('</ol>'); inOl = false; }
      result.push('<br/>');
    } else {
      if (inUl) { result.push('</ul>'); inUl = false; }
      if (inOl) { result.push('</ol>'); inOl = false; }
      result.push(`<p>${trimmed}</p>`);
    }
  }
  if (inUl) result.push('</ul>');
  if (inOl) result.push('</ol>');

  return result.join('');
}

function extractSharpQuote(text: string): string {
  const sentences = text
    .replace(/[#*>_`]/g, '')
    .split(/(?<=[。！？.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 26 && s.length <= 150);
  return sentences[0] || text.replace(/[#*>_`]/g, '').slice(0, 120);
}

function chartHashKey(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return `daimon_chat_${Math.abs(h).toString(36)}`;
}

export default function ChatInterface({
  baziText,
  zodiacText,
  evidencePromptBlock,
  blindTestVerdicts,
  voiceTone = 'sanctuary',
  guardianName,
  userName,
  initialReading,
  locale = 'zh-TW',
  disableChat,
  pendingYearPrompt = null,
  onClearPendingPrompt,
}: ChatInterfaceProps) {
  const zh = locale === 'zh-TW';
  const storageKey = chartHashKey(baziText);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: initialReading },
  ]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [chatBlocked, setChatBlocked] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState('');
  const [calibrated, setCalibrated] = useState(false);
  const [exportingQuoteIdx, setExportingQuoteIdx] = useState<number | null>(null);
  const [quota, setQuota] = useState({ freeLeftToday: 3, packLeft: 0, total: 3, unlimited: false, maxFreePerDay: 3 });
  const [hydrated, setHydrated] = useState(false);
  const [serverCredits, setServerCredits] = useState(0);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as { messages?: Message[]; pendingQuestion?: string };
        if (parsed.messages && parsed.messages.length > 1) {
          setMessages([{ role: 'assistant', content: initialReading }, ...parsed.messages.slice(1)]);
        }
        if (parsed.pendingQuestion) {
          setInput(parsed.pendingQuestion);
        }
      }
    } catch {
      // ignore
    }
    setHydrated(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length <= 1) return [{ role: 'assistant', content: initialReading }];
      if (prev[0].role === 'assistant' && prev[0].content !== initialReading && prev[0].content.length < initialReading.length) {
        return [{ role: 'assistant', content: initialReading }, ...prev.slice(1)];
      }
      return prev;
    });
  }, [initialReading]);

  useEffect(() => {
    if (typeof window === 'undefined' || !hydrated) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ messages, pendingQuestion }));
    } catch {
      // ignore
    }
  }, [messages, pendingQuestion, storageKey, hydrated]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    setQuota(getChatQuota());
    if (canUseChatTurn()) setChatBlocked(false);
  }, [messages.length]);

  useEffect(() => {
    const syncAll = async () => {
      const [, cred] = await Promise.all([syncServerEntitlements(), fetchCreditsState()]);
      const bal = cred?.wallet?.balance ?? 0;
      setServerCredits(bal);
      setQuota(getChatQuota());
      if (canUseChatTurn() || bal >= 5) setChatBlocked(false);
    };
    void syncAll();
    const h = () => void syncAll();
    window.addEventListener(WALLET_UPDATED_EVENT, h);
    return () => window.removeEventListener(WALLET_UPDATED_EVENT, h);
  }, []);

  const quickQuestions = zh
    ? [
        { label: '未來18個月擇時', text: '結合我當前大運、今年與明年流年以及西盤行運，未來18個月哪個季度最該主動出擊，哪個階段必須守住現金流與邊界？' },
        { label: '事業換道決斷', text: '從我的本命格局與當下氣機來看，我現在更適合在既有平台深耕拿結果，還是另起爐灶換賽道？請給出明確判準。' },
        { label: '親密關係暗礁', text: '請直指我在親密關係中最容易反覆踩中的結構性盲區（日支夫妻宮與金月相位），以及冷戰時的具體破局動作。' },
        { label: '東西盤內在張力', text: '我這張盤裡東方四柱與西方星盤最核心的矛盾拉扯在哪裡？我該如何在日常決策中平衡這兩股力量？' },
      ]
    : [
        { label: 'Next 18-Month Timing', text: 'Cross-referencing my current 10-Year Decade, annual pillars, and live Western transits: when is my sharpest strike window over the next 18 months, and when should I conserve?' },
        { label: 'Career Pivot vs. Depth', text: 'Given my structural pattern and current cycle posture, does my chart favor compounding inside an existing institution right now or breaking out into a new lane?' },
        { label: 'Relational Blind Spot', text: 'Name my most recurring relational friction pattern (Day Branch spouse palace + Venus/Moon dynamics) and the exact move that breaks a stalemate.' },
        { label: 'East × West Tension', text: 'Where do my Eastern Four Pillars and Western natal chart pull in opposite directions, and how do I turn that tension into leverage?' },
      ];

  const calibrate = (result: 'match' | 'partial' | 'miss') => {
    if (calibrated || isStreaming) return;
    setCalibrated(true);
    trackCalibration(result);
    const prompts = zh
      ? {
          match: '這份首輪推演非常切中我。請不要客套誇獎，直接針對證據最強的那條主線，給我未來30天內可執行的兩個決策錨點，並指出一個我最容易自欺的盲點。',
          partial: '有一半切中，另一半和我的實際體感有出入。請拆解最關鍵的兩條推論，只問我一個具體現實問題來重新校準。',
          miss: '這和我的真實處境偏差較大。請先檢查真太陽時、時辰邊界或從格/扶抑取用是否存在臨界反轉，並用兩個具體問題重新校準。',
        }
      : {
          match: 'This lands sharply. Skip any flattery — narrow the strongest signal into two concrete moves for the next 30 days and name one blind spot where I am most likely to fool myself.',
          partial: 'About half lands and half misses my lived reality. Isolate the two core hypotheses and ask me one concrete real-world question to recalibrate.',
          miss: 'This misses my lived experience. Audit whether True Solar Time, shichen boundary, or strength/follow regime sits near a flip threshold, and ask two grounded questions to recalibrate.',
        };
    void sendMessage(prompts[result]);
  };

  const trackCalibration = (result: 'match' | 'partial' | 'miss') => {
    track('reading_calibrated', { result });
    void fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        anonymousId: getAnonymousId(),
        category: 'reading',
        rating: result === 'match' ? 5 : result === 'partial' ? 3 : 1,
        message: `Calibration: ${result}`,
        path: window.location.pathname,
      }),
    }).catch(() => undefined);
  };

  const handleExportQuote = async (content: string, idx: number) => {
    setExportingQuoteIdx(idx);
    try {
      const canvas = await generateQuoteCard({
        quote: extractSharpQuote(content),
        guardianTitle: guardianName || 'Daimon Synthesis',
        userName,
        dateLabel: new Date().toISOString().slice(0, 10),
        locale: zh ? 'zh-TW' : 'en',
      });
      await shareOrDownloadCanvas(canvas, `daimon-insight-${idx + 1}.png`);
      track('share_created', { share_type: 'quote_card' });
    } catch (err) {
      console.error('Quote export failed:', err);
    }
    setExportingQuoteIdx(null);
  };

  useEffect(() => {
    if (pendingYearPrompt && !isStreaming) {
      onClearPendingPrompt?.();
      void sendMessage(pendingYearPrompt);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingYearPrompt]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isStreaming) return;

    if (!canUseChatTurn() && serverCredits < 5) {
      setPendingQuestion(text.trim());
      setChatBlocked(true);
      setInput(text);
      return;
    }

    recordSoulMemory({ kind: 'chat_question', summary: text.trim() });
    const userMessage: Message = { role: 'user', content: text.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsStreaming(true);
    useChatTurn();
    setQuota(getChatQuota());

    try {
      const recentCheckIns = getRecentEntries(7).map((e) => ({
        date: e.date,
        ganZhi: e.ganZhi,
        tenGod: e.tenGod,
        accuracy: e.accuracy,
        mood: e.mood,
        note: e.note,
      }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          baziText,
          zodiacText,
          evidencePromptBlock,
          blindTestVerdicts,
          voiceTone,
          anonymousId: getAnonymousId(),
          recentCheckIns,
          soulMemory: buildClientSoulMemoryContext(8),
          isInitial: false,
          locale,
        }),
      });

      if (response.status === 402) {
        setPendingQuestion(text.trim());
        setChatBlocked(true);
        setMessages(messages);
        setIsStreaming(false);
        return;
      }

      if (!response.ok) throw new Error('Chat request failed');

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No reader');

      const decoder = new TextDecoder();
      let assistantText = '';
      let sseBuf = '';

      setMessages([...newMessages, { role: 'assistant', content: '' }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        sseBuf += decoder.decode(value, { stream: true });
        const lines = sseBuf.split('\n');
        sseBuf = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              if (typeof parsed.creditBalance === 'number') {
                setServerCredits(parsed.creditBalance);
                notifyWalletUpdated();
              }
              if (parsed.paywall) {
                setChatBlocked(true);
              } else if (parsed.text) {
                assistantText += parsed.text;
                setMessages([...newMessages, { role: 'assistant', content: assistantText }]);
              }
            } catch {
              // ignore
            }
          }
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: zh ? '連線氣機暫時中斷，請稍後再試一次。' : 'Connection interrupted briefly. Please send that once more.',
        },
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
      <div className="flex-1 overflow-y-auto pb-4 scroll-smooth">
        {messages.map((msg, i) => (
          <div key={i}>
            {i > 0 && <div className="msg-separator my-5" />}
            <div className={`msg-slide-in ${msg.role === 'user' ? 'flex justify-end' : ''}`}>
              {msg.role === 'assistant' ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-gold-500 via-gold-400 to-gold-700 flex items-center justify-center text-[10px] text-void font-bold flex-shrink-0">
                        ◈
                      </div>
                      <span className="text-xs text-gold-500/80 font-medium">
                        {guardianName || 'Daimon'}
                      </span>
                    </div>
                    {msg.content.length > 40 && !isStreaming && (
                      <button
                        type="button"
                        onClick={() => handleExportQuote(msg.content, i)}
                        disabled={exportingQuoteIdx === i}
                        className="text-[11px] text-paper-300/50 hover:text-gold-400 transition-colors px-2 py-0.5 rounded border border-white/[0.06] hover:border-gold-500/30"
                      >
                        {exportingQuoteIdx === i
                          ? (zh ? '製圖中…' : 'Rendering…')
                          : (zh ? '淬鍊金句卡' : 'Save 3:4 Quote Card')}
                      </button>
                    )}
                  </div>
                  <div
                    className="chat-content text-sm text-paper-200/90 leading-relaxed pl-8"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }}
                  />
                </div>
              ) : (
                <div className="max-w-[85%] sm:max-w-[80%] bg-gold-500/12 border border-gold-500/25 rounded-2xl rounded-br-md px-4 py-3">
                  <p className="text-sm text-paper-100">{msg.content}</p>
                </div>
              )}
            </div>
          </div>
        ))}

        {isStreaming && messages[messages.length - 1]?.content === '' && (
          <div className="flex items-center gap-2 text-paper-300/50 msg-slide-in mt-3">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-gold-500 to-gold-700 flex items-center justify-center text-[10px] text-void font-bold flex-shrink-0">
              ◈
            </div>
            <div className="flex items-center gap-1.5 bg-white/[0.03] rounded-full px-3 py-2">
              <span className="typing-dot w-1.5 h-1.5 bg-gold-500 rounded-full inline-block" />
              <span className="typing-dot w-1.5 h-1.5 bg-gold-500 rounded-full inline-block" />
              <span className="typing-dot w-1.5 h-1.5 bg-gold-500 rounded-full inline-block" />
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Resonance Calibration Strip */}
      {messages.length === 1 && !disableChat && (
        <div className="px-4 py-3 space-y-2 border-t border-white/[0.06]">
          <p className="text-xs text-paper-300/70 text-center mb-2">
            {zh ? '應驗校準：這份東西合參首輪推演切中你的真實體感嗎？' : 'Resonance Check: How sharply does this initial synthesis land?'}
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button onClick={() => calibrate('miss')} className="rounded-lg border border-white/10 py-2 text-xs text-paper-300/70 hover:border-red-400/35 hover:text-red-300">
              {zh ? '偏差較大' : 'Off-Target'}
            </button>
            <button onClick={() => calibrate('partial')} className="rounded-lg border border-white/10 py-2 text-xs text-paper-300/70 hover:border-gold-500/35 hover:text-gold-400">
              {zh ? '一半切中' : 'Half True'}
            </button>
            <button onClick={() => calibrate('match')} className="rounded-lg border border-gold-500/35 bg-gold-500/[0.08] py-2 text-xs text-gold-400 font-medium">
              {zh ? '極準・深入推進' : 'Spot On · Go Deeper'}
            </button>
          </div>
        </div>
      )}

      {/* Quick Prompts */}
      {messages.length <= 1 && !disableChat && (
        <div className="mb-3 pt-1">
          <div className="flex flex-wrap gap-2">
            {quickQuestions.map((q) => (
              <button
                key={q.label}
                onClick={() => sendMessage(q.text)}
                disabled={isStreaming}
                className="text-xs px-3.5 py-2 rounded-full border border-white/10 text-paper-200/75 hover:border-gold-500/45 hover:text-gold-400 hover:bg-gold-500/5 transition-all duration-200 disabled:opacity-40 press-effect"
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {chatBlocked && !disableChat && (
        <ChatPaywall
          pendingQuestion={pendingQuestion}
          turnsSpent={quota.maxFreePerDay}
          locale={locale}
          onBonusUnlocked={() => {
            setQuota(getChatQuota());
            if (canUseChatTurn()) setChatBlocked(false);
          }}
        />
      )}

      {!disableChat && !chatBlocked && !quota.unlimited && (quota.packLeft > 0 || (messages.length > 1 && quota.total <= 2)) && (
        <div className="text-center mb-2">
          <p className="text-[11px] text-gold-500/75">
            {quota.packLeft > 0
              ? (zh
                  ? `深度追問餘額：免費 ${quota.freeLeftToday} 輪 + 暢聊包 ${quota.packLeft} 輪`
                  : `Session balance: ${quota.freeLeftToday} daily + ${quota.packLeft} pack turns`)
              : (zh
                  ? `今日免費深度推演剩餘 ${quota.freeLeftToday}/${quota.maxFreePerDay} 輪`
                  : `${quota.freeLeftToday}/${quota.maxFreePerDay} complimentary synthesis turns left today`)}
          </p>
        </div>
      )}

      {!disableChat && !chatBlocked && (
        <div className="border-t border-white/[0.08] pt-3 safe-bottom">
          <div className="flex gap-2 sm:gap-3 items-end">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={zh ? '追問你的大運時機、關係決斷或流年轉折…' : 'Ask about timing windows, career pivots, or relational dynamics…'}
              rows={1}
              className="flex-1 bg-void-lighter border border-white/10 rounded-xl px-4 py-3 text-sm text-paper-100 placeholder-paper-300/40 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500/30 resize-none transition-all duration-200"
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
        </div>
      )}
    </div>
  );
}
