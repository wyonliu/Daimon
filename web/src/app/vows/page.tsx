'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import BirthForm, { BirthFormData } from '@/components/BirthForm';
import { getProfile, saveProfile, UserProfile } from '@/lib/user-profile';
import { calculateBazi, BaziResult } from '@/lib/bazi/calculator';
import { calculateDailyDestiny } from '@/lib/bazi/daily';
import {
  VOW_DOMAINS,
  VowDomain,
  buildVowTalismanPlan,
} from '@/lib/bazi/vow-timing';
import {
  StoredVow,
  getStoredVows,
  createAndSaveVow,
  updateVowPlan,
  markVowFulfilled,
  saveOwnVoiceBlob,
  loadOwnVoiceBlob,
} from '@/lib/vows-store';
import { FiveElementSoundscapePlayer } from '@/lib/audio/five-element-soundscape';
import { useLocale } from '@/components/LocaleProvider';
import { hasSkuAccess, isSanctuaryMember, syncServerEntitlements, recordVerifiedPurchase } from '@/lib/entitlements-client';
import { fetchCreditsState, notifyWalletUpdated } from '@/lib/credits-client';
import { buildClientSoulMemoryContext } from '@/lib/soul-memory';
import { generateVowTalismanCard, shareOrDownloadCanvas } from '@/lib/share-image';
import { track } from '@/lib/analytics';

export default function VowSanctuaryPage() {
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [bazi, setBazi] = useState<BaziResult | null>(null);
  const [vows, setVows] = useState<StoredVow[]>([]);
  const [selectedVowId, setSelectedVowId] = useState<string | null>(null);
  const [composingNew, setComposingNew] = useState(false);

  const [domain, setDomain] = useState<VowDomain>('career');
  const [desire, setDesire] = useState('');
  const [sensoryScene, setSensoryScene] = useState('');
  const [shadowBlock, setShadowBlock] = useState('');
  const [synthesizing, setSynthesizing] = useState(false);

  const [ambientPlaying, setAmbientPlaying] = useState(false);
  const [guardianSpeaking, setGuardianSpeaking] = useState(false);
  const [recordingVoice, setRecordingVoice] = useState(false);
  const [playingOwnVoice, setPlayingOwnVoice] = useState(false);
  const [voiceMsg, setVoiceMsg] = useState('');
  const [revealRawDesireOnCard, setRevealRawDesireOnCard] = useState(false);
  const [exportingCard, setExportingCard] = useState(false);

  const [multiVowUnlocked, setMultiVowUnlocked] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [signedIn, setSignedIn] = useState(false);
  const [redeemingCredits, setRedeemingCredits] = useState(false);
  const [payError, setPayError] = useState('');

  const playerRef = useRef<FiveElementSoundscapePlayer | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const ownAudioRef = useRef<HTMLAudioElement | null>(null);

  const computeChart = useCallback((p: UserProfile) => {
    return calculateBazi(p.year, p.month, p.day, p.hour, p.gender, {
      minute: p.minute ?? 0,
      longitude: p.longitude,
      latitude: p.latitude,
      tzMeridian: p.tzMeridian,
      timeZone: p.timeZone,
      timeBasis: p.longitude !== undefined ? 'true-solar' : 'standard',
    });
  }, []);

  useEffect(() => {
    playerRef.current = new FiveElementSoundscapePlayer();
    const saved = getProfile();
    if (saved) {
      setProfile(saved);
      setBazi(computeChart(saved));
    }
    const stored = getStoredVows();
    setVows(stored);
    const firstActive = stored.find((v) => !v.fulfilledAtISO);
    if (firstActive) setSelectedVowId(firstActive.id);

    void (async () => {
      await syncServerEntitlements();
      setMultiVowUnlocked(isSanctuaryMember() || hasSkuAccess('vow-atelier'));
      const c = await fetchCreditsState();
      if (c) {
        setSignedIn(c.signedIn);
        setWalletBalance(c.wallet?.balance ?? 0);
        setMultiVowUnlocked(isSanctuaryMember() || hasSkuAccess('vow-atelier'));
      }
    })();

    return () => {
      playerRef.current?.stop();
      ownAudioRef.current?.pause();
    };
  }, [computeChart]);

  const handleProfileSubmit = (data: BirthFormData) => {
    const p: UserProfile = {
      name: data.name || (zh ? '命主' : 'Seeker'),
      year: data.year,
      month: data.month,
      day: data.day,
      hour: data.hour,
      minute: data.minute,
      gender: data.gender,
      longitude: data.longitude,
      latitude: data.latitude,
      tzMeridian: data.tzMeridian,
      timeZone: data.timeZone,
      timeBasis: data.longitude !== undefined ? 'true-solar' : 'standard',
      savedAt: new Date().toISOString(),
    };
    saveProfile(p);
    setProfile(p);
    setBazi(computeChart(p));
  };

  const activeVows = vows.filter((v) => !v.fulfilledAtISO);
  const fulfilledVows = vows.filter((v) => Boolean(v.fulfilledAtISO));
  const currentVow = activeVows.find((v) => v.id === selectedVowId) || activeVows[0] || null;
  const needsMultiVowGate = composingNew && activeVows.length >= 1 && !multiVowUnlocked;

  const handleCastVow = async () => {
    if (!bazi || desire.trim().length < 2) return;
    const today = calculateDailyDestiny(bazi, new Date());
    const plan = buildVowTalismanPlan({
      bazi,
      domain,
      desire,
      sensoryScene,
      shadowBlock,
    });
    const created = createAndSaveVow({
      createdGanZhi: today.liuRi.ganZhi,
      domain,
      desire,
      sensoryScene,
      shadowBlock,
      plan,
    });
    const nextList = getStoredVows();
    setVows(nextList);
    setSelectedVowId(created.id);
    setComposingNew(false);
    setDesire('');
    setSensoryScene('');
    setShadowBlock('');
    track('daily_view', { surface: 'vow_sanctuary', domain });

    playerRef.current?.start(plan.favorableElement, 0.24);
    setAmbientPlaying(true);

    setSynthesizing(true);
    try {
      const topWin = plan.nextStrikeWindows[0];
      const res = await fetch('/api/vows/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain,
          desire: created.desire,
          sensoryScene: created.sensoryScene,
          shadowBlock: created.shadowBlock,
          favorableElement: plan.favorableElement,
          strikeDateISO: topWin?.dateISO,
          strikeGanZhi: topWin?.ganZhi,
          strikeSpan: topWin?.shichenSpan,
          todayPhase: plan.todayPhase,
          locale: zh ? 'zh-TW' : 'en',
          soulMemory: buildClientSoulMemoryContext(5),
        }),
      });
      if (res.ok) {
        const dto = await res.json();
        if (dto.futureNarrative && Array.isArray(dto.threeAffirmations) && dto.threeAffirmations.length >= 3) {
          const patch = zh
            ? {
                futureNarrativeZh: dto.futureNarrative,
                threeAffirmationsZh: [dto.threeAffirmations[0], dto.threeAffirmations[1], dto.threeAffirmations[2]] as [string, string, string],
                ...(dto.microAction ? { microActionZh: dto.microAction } : {}),
              }
            : {
                futureNarrativeEn: dto.futureNarrative,
                threeAffirmationsEn: [dto.threeAffirmations[0], dto.threeAffirmations[1], dto.threeAffirmations[2]] as [string, string, string],
                ...(dto.microAction ? { microActionEn: dto.microAction } : {}),
              };
          updateVowPlan(created.id, patch);
          setVows(getStoredVows());
        }
      }
    } catch {
      // deterministic talisman is already rendered cleanly
    } finally {
      setSynthesizing(false);
    }
  };

  const toggleAmbient = () => {
    if (!currentVow || !playerRef.current) return;
    if (ambientPlaying) {
      playerRef.current.stop();
      setAmbientPlaying(false);
      setGuardianSpeaking(false);
    } else {
      playerRef.current.start(currentVow.plan.favorableElement, 0.26);
      setAmbientPlaying(true);
    }
  };

  const playGuardianEcho = () => {
    if (!currentVow || !playerRef.current) return;
    const p = currentVow.plan;
    const text = zh
      ? `${p.futureNarrativeZh} ${p.threeAffirmationsZh.join(' ')}`
      : `${p.futureNarrativeEn} ${p.threeAffirmationsEn.join(' ')}`;
    setAmbientPlaying(true);
    setGuardianSpeaking(true);
    playerRef.current.speakGuardianEcho(text, p.favorableElement, zh, () => {
      setGuardianSpeaking(false);
    });
  };

  const toggleRecordOwnVoice = async () => {
    if (!currentVow) return;
    if (recordingVoice && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecordingVoice(false);
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setVoiceMsg(zh ? '當前瀏覽器不支援麥克風錄製。' : 'Microphone recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        await saveOwnVoiceBlob(currentVow.id, blob);
        setVows(getStoredVows());
        setVoiceMsg(zh ? '本我言靈已私密保存在本機（IndexedDB），絕不上傳伺服器。' : 'Own-voice imprint saved privately on this device (IndexedDB).');
      };
      rec.start();
      mediaRecorderRef.current = rec;
      setRecordingVoice(true);
      setVoiceMsg(zh ? '正在錄音…請從容跟讀上方三句金色言靈，讀完再點一次封存。' : 'Recording... Read the 3 golden affirmations aloud, then tap again to seal.');
      window.setTimeout(() => {
        if (rec.state === 'recording') {
          rec.stop();
          setRecordingVoice(false);
        }
      }, 28_000);
    } catch {
      setVoiceMsg(zh ? '未取得麥克風權限，請在瀏覽器地址欄允許麥克風後重試。' : 'Microphone permission denied. Enable access in your browser to record.');
    }
  };

  const playOwnVoiceMix = async () => {
    if (!currentVow) return;
    const blob = await loadOwnVoiceBlob(currentVow.id);
    if (!blob) {
      setVoiceMsg(zh ? '尚未找到本機錄音，請先跟讀錄製一次。' : 'No local voice imprint found yet—record once above.');
      return;
    }
    if (!ambientPlaying && playerRef.current) {
      playerRef.current.start(currentVow.plan.favorableElement, 0.2);
      setAmbientPlaying(true);
    }
    ownAudioRef.current?.pause();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    ownAudioRef.current = audio;
    setPlayingOwnVoice(true);
    audio.onended = () => {
      setPlayingOwnVoice(false);
      URL.revokeObjectURL(url);
    };
    void audio.play();
  };

  const handleFulfill = () => {
    if (!currentVow || !bazi) return;
    const today = calculateDailyDestiny(bazi, new Date());
    markVowFulfilled(currentVow.id, today.liuRi.ganZhi);
    const updated = getStoredVows();
    setVows(updated);
    const nextActive = updated.find((v) => !v.fulfilledAtISO);
    setSelectedVowId(nextActive?.id || null);
  };

  const handleExportTalisman = async (target: StoredVow) => {
    setExportingCard(true);
    try {
      const domMeta = VOW_DOMAINS.find((d) => d.id === target.domain) || VOW_DOMAINS[0];
      const topWin = target.plan.nextStrikeWindows[0];
      const canvas = await generateVowTalismanCard({
        domainLabel: zh ? domMeta.labelZh : domMeta.labelEn,
        sigil: domMeta.sigil,
        favorableElementLabel: zh ? target.plan.soundscapeTitleZh : target.plan.soundscapeTitleEn,
        createdGanZhi: target.createdGanZhi,
        nextStrikeDate: topWin?.dateISO || target.createdAtISO,
        nextStrikeGanZhi: topWin?.ganZhi || target.createdGanZhi,
        nextStrikeSpan: topWin?.shichenSpan || '09:00–11:00',
        affirmationLine: zh ? target.plan.threeAffirmationsZh[0] : target.plan.threeAffirmationsEn[0],
        desireReveal: revealRawDesireOnCard ? target.desire : undefined,
        fulfilledStamp: target.fulfilledAtISO
          ? `${target.createdAtISO} (${target.createdGanZhi}) → ${target.fulfilledAtISO} (${target.fulfilledGanZhi || ''}) · ${target.daysToFulfill || 1}d`
          : undefined,
        locale: zh ? 'zh-TW' : 'en',
      });
      await shareOrDownloadCanvas(canvas, `daimon-vow-talisman-${target.createdAtISO}.png`);
    } finally {
      setExportingCard(false);
    }
  };

  const handleRedeemMultiVowWithCredits = async () => {
    setRedeemingCredits(true);
    setPayError('');
    try {
      const res = await fetch('/api/credits/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sku: 'vow-atelier' }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        recordVerifiedPurchase('vow-atelier', data.orderId);
        setMultiVowUnlocked(true);
        setWalletBalance(data.balanceAfter ?? walletBalance - 60);
        notifyWalletUpdated();
      } else {
        setPayError(data.error || (zh ? '積分兌換失敗' : 'Unable to redeem credits'));
      }
    } catch {
      setPayError(zh ? '網路連線異常' : 'Network error');
    } finally {
      setRedeemingCredits(false);
    }
  };

  if (!profile || !bazi) {
    return (
      <main className="min-h-screen px-4 py-10 max-w-xl mx-auto space-y-6 pb-28">
        <div className="glass-card rounded-2xl p-6 space-y-3 border border-gold-500/30">
          <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-gold-400">
            {zh ? '心願聖殿 · 迴響' : 'VOW SANCTUARY · FUTURE-SELF ECHO'}
          </span>
          <h1 className="font-display text-2xl font-bold text-paper-100">
            {zh ? '先校準真太陽時本命座標，再鑄刻你的心願靈符' : 'Calibrate Your True Solar Chart to Cast Your First Free Vow Talisman'}
          </h1>
          <p className="text-xs text-paper-300/75 leading-relaxed">
            {zh
              ? '不同於盲目重複口號的許願應用，Daimon 會根據你的本命喜用五行合成專屬五音聲場，並掃描未來 30 日流日與十二時辰，區分「涵養蓄力期」與「兩小時天時破局窗」。首願 100% 免費開放。'
              : 'Unlike blind affirmation apps that backfire on low-energy days, Daimon binds your vow to your natal favorable element, synthesizes a 5-element procedural soundscape, and pinpoints your exact 2-hour True Solar strike windows. First vow is 100% free.'}
          </p>
        </div>
        <BirthForm onSubmit={handleProfileSubmit} loading={false} />
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-8 max-w-2xl mx-auto space-y-6 pb-28">
      <section className="glass-card rounded-2xl p-6 border border-gold-500/30 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-gold-400">
            {zh ? '心願聖殿 · 迴響 (VOW SANCTUARY)' : 'VOW SANCTUARY · FUTURE-SELF ECHO'}
          </span>
          {activeVows.length > 0 && (
            <button
              type="button"
              onClick={() => setComposingNew((v) => !v)}
              className="px-3 py-1 rounded-full border border-gold-500/40 bg-gold-500/10 text-xs text-gold-200 hover:bg-gold-500/20 transition-colors"
            >
              {composingNew
                ? (zh ? '返回當前心願' : 'Back to Active Vow')
                : (zh ? '+ 立新願 (多願並行)' : '+ New Parallel Vow')}
            </button>
          )}
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-paper-100">
          {zh ? '西盤照見凌晨兩點的卡點，東盤鎖定破局吉時' : 'WOOP Shadow Contrast × True Solar Strike Timing'}
        </h1>
        <p className="text-xs sm:text-sm text-paper-300/75 leading-relaxed">
          {zh
            ? `本命日主 ${bazi.dayMaster.stem}（喜用五行：${bazi.favorableElements.join(' / ')}）· 首樁心願完整免費開放五音環境聲場、守護靈夜聽、本我言靈提詞錄音與 3:4 黑曜金靈符導出。`
            : `Natal Day Master ${bazi.dayMaster.stem} (Favorable: ${bazi.favorableElements.join(' / ')}) · Your first active vow includes 5-Element procedural audio, Guardian Night Echo, private Own-Voice Teleprompter imprint, and 3:4 Talisman export completely free.`}
        </p>

        {activeVows.length > 1 && !composingNew && (
          <div className="flex flex-wrap gap-2 pt-2">
            {activeVows.map((v) => {
              const dm = VOW_DOMAINS.find((d) => d.id === v.domain) || VOW_DOMAINS[0];
              const isSel = currentVow?.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVowId(v.id)}
                  className={`px-3 py-1.5 rounded-full text-xs border transition-all ${
                    isSel
                      ? 'border-gold-400 bg-gold-500/20 text-gold-200 font-semibold'
                      : 'border-white/10 bg-white/[0.03] text-paper-300/70 hover:text-paper-100'
                  }`}
                >
                  {dm.sigil} {zh ? dm.labelZh : dm.labelEn} · {v.desire.slice(0, 12)}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {needsMultiVowGate ? (
        <section className="glass-card rounded-2xl p-6 border border-gold-500/35 space-y-4">
          <div className="text-[10px] font-mono tracking-[0.2em] uppercase text-gold-400">
            {zh ? '多心願並行聖殿通行證' : 'PARALLEL VOW SANCTUARY ACCESS'}
          </div>
          <h2 className="font-display text-xl font-semibold text-paper-100">
            {zh ? '你已擁有一樁免費守護中的心願 · 解鎖最多 5 願並行（事業／羈絆／財富同頻）' : 'Your First Vow Is Active Free · Unlock Up to 5 Concurrent Vows'}
          </h2>
          <p className="text-xs sm:text-sm text-paper-300/75 leading-relaxed">
            {zh
              ? '可使用 60 ✦ 靈犀積分即刻 0 元直兌，或以創始八折 $3.19（優惠碼 DAIMON20，原價 $3.99）永久解鎖多願並行；聖殿月卡／年卡會員自動享有無限心願席位。'
              : 'Redeem instantly for 60 ✦ Sovereign Credits ($0 cash), unlock permanently for $3.19 with code DAIMON20 (20% off $3.99), or enjoy unlimited vows inside Sanctuary Monthly/Annual.'}
          </p>

          {payError && <p className="text-xs text-rose-300">{payError}</p>}

          <div className="grid sm:grid-cols-2 gap-3 pt-1">
            {signedIn && walletBalance >= 60 ? (
              <button
                type="button"
                disabled={redeemingCredits}
                onClick={handleRedeemMultiVowWithCredits}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 text-void font-semibold text-xs sm:text-sm hover:opacity-95 transition-opacity"
              >
                {redeemingCredits
                  ? (zh ? '正在兌換…' : 'Redeeming…')
                  : (zh ? `用 60 ✦ 積分即刻解鎖（餘額 ${walletBalance} ✦）` : `Redeem 60 ✦ Credits (Balance: ${walletBalance} ✦)`)}
              </button>
            ) : (
              <Link
                href="/account?next=%2Fvows"
                className="w-full py-3 px-4 rounded-xl border border-gold-500/40 bg-gold-500/10 text-gold-200 font-semibold text-xs sm:text-sm text-center hover:bg-gold-500/20 transition-colors"
              >
                {zh ? '登入領 +30 ✦ 迎新積分 + 每日簽到累積兌換' : 'Sign In (+30 ✦ Welcome Gift) to Collect Credits'}
              </Link>
            )}

            <Link
              href="/pay?sku=vow-atelier&promo=DAIMON20&returnUrl=%2Fvows"
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 text-void font-semibold text-xs sm:text-sm text-center hover:opacity-95 transition-opacity"
            >
              {zh ? '單次微購永久解鎖 $3.19 (DAIMON20)' : 'One-Time Unlock · $3.19 (DAIMON20)'}
            </Link>
          </div>
        </section>
      ) : activeVows.length === 0 || composingNew ? (
        <section className="glass-card rounded-2xl p-6 space-y-5">
          <div>
            <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-gold-400">
              {zh ? '第一階 · 三問立願（60 秒心鏡校準）' : 'STAGE 1 · 60-SECOND THREE-QUESTION RITUAL'}
            </span>
            <h2 className="font-display text-lg font-semibold text-paper-100 mt-1">
              {zh ? '選擇心願領域，用你最真實的話寫下所求與暗面顧慮' : 'Select Your Vow Domain & Write Without Filters'}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {VOW_DOMAINS.map((d) => {
              const active = domain === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDomain(d.id)}
                  className={`px-3.5 py-2 rounded-full text-xs transition-all border ${
                    active
                      ? 'bg-gradient-to-r from-gold-500 to-gold-400 text-void font-semibold border-gold-300'
                      : 'bg-white/[0.03] border-white/10 text-paper-200 hover:border-gold-500/40'
                  }`}
                >
                  {d.sigil} {zh ? d.labelZh : d.labelEn}
                </button>
              );
            })}
          </div>

          <div className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-gold-300">
                {zh ? '01 · 所求之事（可寫具體人名、項目、數字或期限）' : '01 · Concrete Desire (names, milestones, numbers, or timeline)'}
              </span>
              <textarea
                rows={2}
                value={desire}
                onChange={(e) => setDesire(e.target.value)}
                placeholder={zh ? '例如：在立春前順利敲定新產品首輪融資與核心破局增長…' : 'e.g. Close our key career transition / launch milestone cleanly before spring…'}
                className="w-full rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5 text-sm text-paper-100 placeholder:text-paper-300/35 focus:outline-none focus:border-gold-400"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-gold-300">
                {zh ? '02 · 已成之景（實現那天你身處哪裡？第一眼看到什麼、鬆下哪口氣？）' : '02 · Lived Sensory Scene (where are you standing when the weight finally lifts?)'}
              </span>
              <textarea
                rows={2}
                value={sensoryScene}
                onChange={(e) => setSensoryScene(e.target.value)}
                placeholder={zh ? '例如：清晨坐在窗邊喝熱咖啡，看著真實用戶湧入與到帳通知，肩頸徹底放鬆下來…' : 'e.g. Quiet morning coffee watching real confirmations arrive, shoulders finally dropping…'}
                className="w-full rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5 text-sm text-paper-100 placeholder:text-paper-300/35 focus:outline-none focus:border-gold-400"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-gold-300">
                {zh ? '03 · 凌晨兩點的暗面阻力（WOOP 心理對比：沒人看見時最怕哪一步卡住？）' : '03 · 2 AM Shadow Obstacle (WOOP: what hidden fear or bottleneck pulls at you?)'}
              </span>
              <textarea
                rows={2}
                value={shadowBlock}
                onChange={(e) => setShadowBlock(e.target.value)}
                placeholder={zh ? '例如：怕在低谷日沉不住氣亂改方向，或怕主動出擊沒有回音…' : 'e.g. Fear of over-forcing on low-tide days or hesitating when the real door opens…'}
                className="w-full rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5 text-sm text-paper-100 placeholder:text-paper-300/35 focus:outline-none focus:border-gold-400"
              />
            </label>
          </div>

          <button
            type="button"
            disabled={desire.trim().length < 2}
            onClick={handleCastVow}
            className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 text-void font-semibold text-sm disabled:opacity-40 hover:opacity-95 transition-opacity"
          >
            {zh ? '以真太陽時鑄刻心願靈符 · 即刻免費試聽五音迴響' : 'Cast True Solar Vow Talisman & Listen Free'}
          </button>
        </section>
      ) : currentVow ? (
        <div className="space-y-5">
          <section className="glass-card rounded-2xl p-6 border border-gold-500/35 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono text-gold-300">
                {(VOW_DOMAINS.find((d) => d.id === currentVow.domain) || VOW_DOMAINS[0]).sigil}{' '}
                {zh
                  ? (VOW_DOMAINS.find((d) => d.id === currentVow.domain) || VOW_DOMAINS[0]).labelZh
                  : (VOW_DOMAINS.find((d) => d.id === currentVow.domain) || VOW_DOMAINS[0]).labelEn}{' '}
                · {currentVow.createdAtISO} ({currentVow.createdGanZhi})
              </span>
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-semibold border ${
                  currentVow.plan.todayPhase === 'strike'
                    ? 'bg-gold-500/20 border-gold-400 text-gold-200'
                    : 'bg-sky-500/15 border-sky-400/35 text-sky-200'
                }`}
              >
                {currentVow.plan.todayPhase === 'strike'
                  ? (zh ? `今日：天時破局日 (${currentVow.plan.todayAlignmentScore})` : `Today: Strike Day (${currentVow.plan.todayAlignmentScore})`)
                  : (zh ? `今日：涵養蓄力期 (${currentVow.plan.todayAlignmentScore})` : `Today: Gestation Phase (${currentVow.plan.todayAlignmentScore})`)}
              </span>
            </div>

            <h2 className="font-display text-xl font-bold text-paper-100">{currentVow.desire}</h2>
            <p className="text-xs font-mono text-gold-400/90">
              {zh ? currentVow.plan.soundscapeTitleZh : currentVow.plan.soundscapeTitleEn}
            </p>
          </section>

          <section className="glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-gold-400">
                {zh ? '未來迴響夜聽 · FUTURE-SELF NARRATIVE' : 'FUTURE-SELF ECHO & 5-ELEMENT SOUNDSCAPE'}
              </span>
              {synthesizing && (
                <span className="text-[11px] text-gold-300 animate-pulse">
                  {zh ? '守護靈深度潤色中…' : 'Refining bespoke echo…'}
                </span>
              )}
            </div>

            <p className="font-serif text-sm sm:text-base text-paper-100/95 leading-relaxed">
              {zh ? currentVow.plan.futureNarrativeZh : currentVow.plan.futureNarrativeEn}
            </p>

            <div className="grid sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={toggleAmbient}
                className="py-2.5 px-4 rounded-xl border border-gold-500/35 bg-white/[0.03] text-xs sm:text-sm text-gold-200 hover:bg-gold-500/15 transition-colors"
              >
                {ambientPlaying
                  ? (zh ? '■ 停止五音環境聲場' : '■ Stop 5-Element Soundscape')
                  : (zh ? '◈ 播放本命五音環境聲場' : '◈ Play 5-Element Soundscape')}
              </button>

              <button
                type="button"
                onClick={playGuardianEcho}
                className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 text-void font-semibold text-xs sm:text-sm hover:opacity-95 transition-opacity"
              >
                {guardianSpeaking
                  ? (zh ? '守護靈正在朗讀夜聽…' : 'Guardian Narrating…')
                  : (zh ? '▶ 守護靈未來迴響夜聽' : '▶ Guardian Narrated Night Echo')}
              </button>
            </div>
          </section>

          <section className="glass-card rounded-2xl p-6 space-y-4">
            <div>
              <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-gold-400">
                {zh ? '本我言靈提詞刻印（15 秒本機私密混音）' : 'OWN-VOICE TELEPROMPTER IMPRINT (PRIVATE ON-DEVICE)'}
              </span>
              <p className="text-xs text-paper-300/70 mt-1">
                {zh
                  ? '研究證實大腦對「自己聲音」讀出的篤定言靈具有最高神經連續性，且徹底避免 TTS 讀錯專名。錄音僅存於你的設備本地。'
                  : 'Hearing your own calm voice over your natal 5-element soundscape triggers maximum ESV neural self-continuity. Audio never leaves your device.'}
              </p>
            </div>

            <div className="space-y-3 rounded-xl bg-black/35 border border-gold-500/20 p-4">
              {(zh ? currentVow.plan.threeAffirmationsZh : currentVow.plan.threeAffirmationsEn).map((line, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="text-xs font-mono text-gold-400 mt-0.5">0{i + 1}</span>
                  <p className="font-serif text-sm sm:text-base text-gold-200 leading-relaxed">{line}</p>
                </div>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={toggleRecordOwnVoice}
                className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  recordingVoice
                    ? 'bg-rose-500/90 text-white'
                    : 'border border-gold-500/40 bg-gold-500/10 text-gold-200 hover:bg-gold-500/20'
                }`}
              >
                {recordingVoice
                  ? (zh ? '● 點擊完成封存錄音' : '● Tap to Finish & Seal Voice')
                  : (zh ? '● 跟讀錄製本我言靈 (15s)' : '● Record Own-Voice Affirmations')}
              </button>

              <button
                type="button"
                onClick={playOwnVoiceMix}
                disabled={!currentVow.hasOwnVoice && !playingOwnVoice}
                className="py-2.5 px-4 rounded-xl border border-white/15 bg-white/[0.04] text-xs sm:text-sm text-paper-100 disabled:opacity-35 hover:border-gold-400 transition-colors"
              >
                {playingOwnVoice
                  ? (zh ? '正在回放本我五音混音…' : 'Playing Own-Voice Mix…')
                  : (zh ? '▶ 回放本我原聲 × 五音混音' : '▶ Play Own Voice × 5-Element Mix')}
              </button>
            </div>

            {voiceMsg && <p className="text-xs text-gold-300/85">{voiceMsg}</p>}
          </section>

          <section className="glass-card rounded-2xl p-6 space-y-4">
            <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-gold-400">
              {zh ? '未來 30 日真太陽時破局吉時 · PRIME STRIKE WINDOWS' : 'NEXT 30-DAY TRUE SOLAR STRIKE WINDOWS'}
            </span>

            <div className="space-y-2.5">
              {currentVow.plan.nextStrikeWindows.map((win) => (
                <div key={`${win.dateISO}-${win.shichenSpan}`} className="rounded-xl bg-white/[0.03] border border-white/10 p-3.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-sm font-semibold text-gold-200">
                      {win.dateISO} · {win.ganZhi} ({zh ? win.tenGodZh : win.tenGodEn})
                    </span>
                    <span className="text-xs font-mono text-gold-400">
                      {win.shichenSpan} · {win.score}
                    </span>
                  </div>
                  <p className="text-xs text-paper-300/80 leading-relaxed">
                    {zh ? win.reasonZh : win.reasonEn}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-gold-500/10 border border-gold-500/30 p-3.5 text-xs text-paper-100 leading-relaxed">
              <strong className="text-gold-300">{zh ? '◈ 破局五分鐘微行動：' : '◈ 5-Minute Strike Micro-Action: '}</strong>
              {zh ? currentVow.plan.microActionZh : currentVow.plan.microActionEn}
            </div>

            <div className="rounded-xl bg-white/[0.02] border border-white/10 p-3 text-xs text-paper-300/70 leading-relaxed">
              <strong className="text-paper-200">{zh ? `△ 涵養留白日（${currentVow.plan.cautionWindow.dateISO} ${currentVow.plan.cautionWindow.ganZhi}）：` : `△ Gestation Rest Day (${currentVow.plan.cautionWindow.dateISO} ${currentVow.plan.cautionWindow.ganZhi}): `}</strong>
              {zh ? currentVow.plan.cautionWindow.reasonZh : currentVow.plan.cautionWindow.reasonEn}
            </div>
          </section>

          <section className="glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-gold-400">
                {zh ? '3:4 黑曜金心願靈符卡 & 應驗還願' : '3:4 TALISMAN SHARE CARD & FULFILLMENT SEAL'}
              </span>
              <label className="inline-flex items-center gap-1.5 text-xs text-paper-300/75 cursor-pointer">
                <input
                  type="checkbox"
                  checked={revealRawDesireOnCard}
                  onChange={(e) => setRevealRawDesireOnCard(e.target.checked)}
                  className="accent-[#C9A96E]"
                />
                <span>{zh ? '在卡片顯示心願原文（預設隱私保護）' : 'Show raw vow text on card'}</span>
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={exportingCard}
                onClick={() => handleExportTalisman(currentVow)}
                className="py-3 px-4 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 text-void font-semibold text-xs sm:text-sm hover:opacity-95 transition-opacity"
              >
                {exportingCard
                  ? (zh ? '正在鑄印 3:4 靈符…' : 'Rendering 3:4 Talisman…')
                  : (zh ? '導出 3:4 黑曜金心願靈符卡' : 'Export 3:4 Obsidian-Gold Vow Talisman')}
              </button>

              <button
                type="button"
                onClick={handleFulfill}
                className="py-3 px-4 rounded-xl border border-gold-500/45 bg-gold-500/10 text-gold-200 font-semibold text-xs sm:text-sm hover:bg-gold-500/20 transition-colors"
              >
                {zh ? '◈ 心願已應驗 · 封印還願歸檔' : '◈ Vow Came True · Seal Fulfillment'}
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {fulfilledVows.length > 0 && (
        <section className="glass-card rounded-2xl p-6 space-y-3">
          <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-gold-400">
            {zh ? '應驗還願長卷 · FULFILLED VOW ARCHIVE' : 'FULFILLED VOW ARCHIVE'}
          </span>
          <div className="space-y-2.5">
            {fulfilledVows.map((fv) => (
              <div key={fv.id} className="rounded-xl bg-white/[0.03] border border-gold-500/25 p-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="font-serif text-sm font-semibold text-gold-200">{fv.desire}</p>
                  <p className="text-[11px] font-mono text-paper-300/60 mt-0.5">
                    {fv.createdAtISO} ({fv.createdGanZhi}) → {fv.fulfilledAtISO} ({fv.fulfilledGanZhi}) · {fv.daysToFulfill || 1} {zh ? '天應驗' : 'days'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleExportTalisman(fv)}
                  className="px-3 py-1.5 rounded-lg border border-gold-500/40 text-xs text-gold-300 hover:bg-gold-500/15 shrink-0"
                >
                  {zh ? '還願印證卡' : 'Fulfillment Card'}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
