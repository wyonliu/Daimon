'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { CITIES, searchCities, findCity } from '@/lib/bazi/cities';
import { previewTrueSolarTime } from '@/lib/bazi/calculator';
import { useLocale } from '@/components/LocaleProvider';
import ElementalParticleCanvas from './ElementalParticleCanvas';

interface OnboardingFlowProps {
  onComplete: (data: {
    year: number;
    month: number;
    day: number;
    hour: number | null;
    minute: number;
    cityKey?: string;
    latitude?: number;
    longitude?: number;
    tzMeridian?: number;
    timeZone?: string;
    timeBasis: 'standard' | 'true-solar';
    name: string;
    gender: 'male' | 'female';
    interests: string[];
  }) => void;
}

const FOCUS_DOMAINS = [
  { id: 'career', zh: '職涯躍遷與創業擇時', en: 'Career & Venture Timing', glyph: '◈' },
  { id: 'love', zh: '親密關係與去留進退', en: 'Bonds & Crossroads', glyph: '☍' },
  { id: 'wealth', zh: '財庫週期與資源配置', en: 'Capital & Cycles', glyph: '○' },
  { id: 'rhythm', zh: '低耗節奏與能量守成', en: 'Energy & Bandwidth', glyph: '≈' },
  { id: 'identity', zh: '白晝氣場與暗夜本心', en: 'Daylight vs. 2 AM Self', glyph: '☉' },
  { id: 'space', zh: '九運方位與雙語賜名', en: 'Space & Naming Atelier', glyph: '☲' },
];

const HOURS = Array.from({ length: 24 }, (_, i) => {
  const label = `${String(i).padStart(2, '0')}:00`;
  const shichen = ['子', '丑', '丑', '寅', '寅', '卯', '卯', '辰', '辰', '巳', '巳', '午', '午', '未', '未', '申', '申', '酉', '酉', '戌', '戌', '亥', '亥', '子'];
  const shichenEn = ['Zi', 'Chou', 'Chou', 'Yin', 'Yin', 'Mao', 'Mao', 'Chen', 'Chen', 'Si', 'Si', 'Wu', 'Wu', 'Wei', 'Wei', 'Shen', 'Shen', 'You', 'You', 'Xu', 'Xu', 'Hai', 'Hai', 'Zi'];
  return { value: String(i), zh: `${label} · ${shichen[i]}時`, en: `${label} · ${shichenEn[i]} Hour` };
});

export default function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const { locale, setLocale } = useLocale();
  const zh = locale === 'zh-TW';

  const [step, setStep] = useState(0);
  const [fadeIn, setFadeIn] = useState(true);
  const [interests, setInterests] = useState<string[]>(['career', 'identity']);
  const [gender, setGender] = useState<'male' | 'female'>('female');
  const [name, setName] = useState('');
  const [year, setYear] = useState('1996');
  const [month, setMonth] = useState('6');
  const [day, setDay] = useState('15');
  const [hour, setHour] = useState('');
  const [minute, setMinute] = useState('0');
  const [cityQuery, setCityQuery] = useState('');
  const [cityKey, setCityKey] = useState('sanfrancisco');
  const [timeBasis, setTimeBasis] = useState<'standard' | 'true-solar'>('true-solar');
  const [loadingProgress, setLoadingProgress] = useState(0);

  const currentYear = new Date().getFullYear();
  const selectedCity = useMemo(() => findCity(cityKey), [cityKey]);
  const filteredCities = useMemo(() => searchCities(cityQuery, 8), [cityQuery]);

  const solarPreview = useMemo(() => {
    if (!hour || !selectedCity || !year || !month || !day) return null;
    return previewTrueSolarTime({
      year: Number(year),
      month: Number(month),
      day: Number(day),
      hour: Number(hour),
      minute: Number(minute || 0),
      longitude: selectedCity.lon,
      tzMeridian: selectedCity.tz,
      timeZone: selectedCity.timeZone,
    });
  }, [year, month, day, hour, minute, selectedCity]);

  const getDaysInMonth = () => {
    if (!year || !month) return 31;
    return new Date(parseInt(year), parseInt(month), 0).getDate();
  };

  const goTo = useCallback((nextStep: number) => {
    setFadeIn(false);
    setTimeout(() => {
      setStep(nextStep);
      setFadeIn(true);
    }, 180);
  }, []);

  useEffect(() => {
    if (step !== 3) return;
    const interval = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return Math.min(100, prev + 8);
      });
    }, 55);
    return () => clearInterval(interval);
  }, [step]);

  const finishOnboarding = () => {
    onComplete({
      year: parseInt(year),
      month: parseInt(month),
      day: parseInt(day),
      hour: hour !== '' ? parseInt(hour) : null,
      minute: hour !== '' ? parseInt(minute) : 0,
      cityKey: selectedCity?.key,
      latitude: selectedCity?.lat,
      longitude: selectedCity?.lon,
      tzMeridian: selectedCity?.tz,
      timeZone: selectedCity?.timeZone,
      timeBasis: hour !== '' && selectedCity ? timeBasis : 'standard',
      name: name.trim() || (zh ? '行者' : 'Seeker'),
      gender,
      interests,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-pattern bilingual-copy">
      {/* Minimalist Top Bar with Language Switch */}
      <header className="flex items-center justify-between px-6 pt-5 pb-2 max-w-2xl w-full mx-auto">
        <div className="flex items-center gap-3">
          {step > 0 && step < 3 && (
            <button
              type="button"
              onClick={() => goTo(step - 1)}
              className="text-xs tracking-widest uppercase text-xuan-dim hover:text-gold-400 transition-colors"
            >
              ← {zh ? '上一步' : 'Back'}
            </button>
          )}
          <span className="text-[11px] tracking-[0.26em] uppercase text-gold-500/80 font-medium">
            DAIMON · 0.9
          </span>
        </div>
        <button
          type="button"
          onClick={() => setLocale(zh ? 'en' : 'zh-TW')}
          className="px-3 py-1 rounded-full border border-gold-500/25 text-[11px] tracking-wider text-xuan-muted hover:border-gold-500/60 hover:text-gold-400 transition-colors"
        >
          {zh ? 'EN' : '繁中'}
        </button>
      </header>

      <div className={`flex-1 flex items-center justify-center px-5 py-8 transition-opacity duration-200 ${fadeIn ? 'opacity-100' : 'opacity-0'}`}>
        {/* STEP 0: Threshold Entry */}
        {step === 0 && (
          <div className="text-center max-w-lg mx-auto">
            <div className="flex justify-center mb-4">
              <ElementalParticleCanvas element="Gold" intensity={1} size={200} />
            </div>
            <p className="text-[11px] tracking-[0.28em] uppercase text-gold-500/80 mb-3">
              {zh ? '東方四柱擇時 × 西方心理星盤' : 'EASTERN TIMING × WESTERN ASTROLABE'}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-gradient-gold tracking-tight mb-5 leading-tight">
              {zh ? '西盤見本心，東盤定進退' : 'Western charts tell you who you are. Eastern pillars tell you when to move.'}
            </h1>
            <p className="text-sm sm:text-base text-xuan-muted leading-relaxed mb-9 max-w-md mx-auto">
              {zh
                ? '以零幻覺天文星曆與真太陽時四柱為底座，拆解你白晝氣場下的凌晨兩點真我，並鎖定未來十年的蓄力與出擊窗口。'
                : 'Built on exact astronomical ephemeris and True Solar Time — decoding your daylight spine, your 2 AM inner tension, and your ten-year windows of action.'}
            </p>
            <button
              type="button"
              onClick={() => goTo(1)}
              className="px-10 py-4 rounded-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-600 text-void font-semibold text-sm tracking-[0.14em] uppercase glow-gold-soft hover:glow-gold press-effect transition-all"
            >
              {zh ? '步入星闕 · 校準座標' : 'Enter the Threshold'}
            </button>
          </div>
        )}

        {/* STEP 1: Focus Domains & Polarity */}
        {step === 1 && (
          <div className="max-w-md w-full mx-auto space-y-7">
            <div className="text-center">
              <p className="text-[10px] tracking-[0.25em] uppercase text-gold-500/70 mb-2">01 / 03</p>
              <h2 className="font-display text-3xl text-xuan mb-2">
                {zh ? '此刻最想看清哪一局？' : 'What calls for clarity right now?'}
              </h2>
              <p className="text-xs text-xuan-dim">
                {zh ? '選擇你的核心關切，推演引擎將優先聚焦對應宮位與行運' : 'Select your live questions to weight the East × West evidence graph'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {FOCUS_DOMAINS.map((item) => {
                const selected = interests.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      setInterests((prev) =>
                        prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id],
                      )
                    }
                    className={`py-3.5 px-4 rounded-xl text-left text-xs transition-all border flex items-center gap-3 press-effect ${
                      selected
                        ? 'bg-gold-500/12 border-gold-500/50 text-xuan'
                        : 'bg-void-lighter/80 border-white/[0.07] text-xuan-muted hover:border-gold-500/25'
                    }`}
                  >
                    <span className="text-gold-400 font-serif text-sm w-4 text-center">{item.glyph}</span>
                    <span className="font-medium">{zh ? item.zh : item.en}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-2">
              <label className="block text-xs text-xuan-dim mb-2 tracking-wider uppercase">
                {zh ? '大運順逆基準（乾坤）' : 'Cycle Direction Polarity'}
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(['female', 'male'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-3 rounded-xl border text-xs font-medium tracking-wider transition-all press-effect ${
                      gender === g
                        ? 'bg-gold-500/12 border-gold-500/50 text-gold-300'
                        : 'bg-void-lighter/80 border-white/[0.07] text-xuan-dim'
                    }`}
                  >
                    {g === 'female' ? (zh ? '坤造 · 女' : 'Yin / Female') : (zh ? '乾造 · 男' : 'Yang / Male')}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => goTo(2)}
              disabled={interests.length === 0}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-gold-600 via-gold-400 to-gold-600 text-void font-semibold text-sm tracking-wider uppercase press-effect disabled:opacity-40"
            >
              {zh ? '下一步 · 時空校準' : 'Continue · Spatiotemporal Calibration'}
            </button>
          </div>
        )}

        {/* STEP 2: Birth Date, Minute, City Search & Live True Solar Time Calibration */}
        {step === 2 && (
          <div className="max-w-md w-full mx-auto space-y-5">
            <div className="text-center">
              <p className="text-[10px] tracking-[0.25em] uppercase text-gold-500/70 mb-1.5">02 / 03</p>
              <h2 className="font-display text-3xl text-xuan mb-1.5">
                {zh ? '出生時空與真太陽時校準' : 'Birth Timestamp & Solar Calibration'}
              </h2>
              <p className="text-xs text-xuan-dim">
                {zh ? '不確定出生時間可直接留空，將自動啟用誠實三柱模式' : 'Leave birth hour blank if unknown — we never fake a noon Hour Pillar'}
              </p>
            </div>

            <div className="glass-card rounded-2xl p-5 space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-gold-400/90 mb-1.5">
                  {zh ? '稱呼（選填）' : 'Name / Moniker (Optional)'}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={zh ? '如：Wyon / 林溪' : 'e.g. Clara / Wyon'}
                  className="w-full bg-void-lighter border border-white/[0.09] rounded-xl px-3.5 py-2.5 text-sm text-xuan placeholder-xuan-dim/50 focus:border-gold-500/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-gold-400/90 mb-1.5">
                  {zh ? '公曆出生年月日' : 'Gregorian Birth Date'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="bg-void-lighter border border-white/[0.09] rounded-xl px-3 py-2.5 text-sm text-xuan focus:border-gold-500/60 focus:outline-none"
                  >
                    {Array.from({ length: 100 }, (_, i) => currentYear - i).map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                  <select
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="bg-void-lighter border border-white/[0.09] rounded-xl px-3 py-2.5 text-sm text-xuan focus:border-gold-500/60 focus:outline-none"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>{String(m).padStart(2, '0')}{zh ? '月' : ''}</option>
                    ))}
                  </select>
                  <select
                    value={day}
                    onChange={(e) => setDay(e.target.value)}
                    className="bg-void-lighter border border-white/[0.09] rounded-xl px-3 py-2.5 text-sm text-xuan focus:border-gold-500/60 focus:outline-none"
                  >
                    {Array.from({ length: getDaysInMonth() }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>{String(d).padStart(2, '0')}{zh ? '日' : ''}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-gold-400/90 mb-1.5">
                  {zh ? '出生時分（未知可選「時辰未知」）' : 'Recorded Birth Time (Or Unknown)'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={hour}
                    onChange={(e) => setHour(e.target.value)}
                    className="bg-void-lighter border border-white/[0.09] rounded-xl px-3 py-2.5 text-xs sm:text-sm text-xuan focus:border-gold-500/60 focus:outline-none"
                  >
                    <option value="">{zh ? '時辰未知（三柱誠實模式）' : 'Unknown Time (3-Pillar Mode)'}</option>
                    {HOURS.map((h) => (
                      <option key={h.value} value={h.value}>{zh ? h.zh : h.en}</option>
                    ))}
                  </select>
                  <select
                    value={minute}
                    onChange={(e) => setMinute(e.target.value)}
                    disabled={hour === ''}
                    className="bg-void-lighter border border-white/[0.09] rounded-xl px-3 py-2.5 text-xs sm:text-sm text-xuan focus:border-gold-500/60 focus:outline-none disabled:opacity-35"
                  >
                    {Array.from({ length: 60 }, (_, m) => (
                      <option key={m} value={m}>{String(m).padStart(2, '0')}{zh ? ' 分' : ' min'}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* City Search + Live True Solar Offset Readout */}
              {hour !== '' && (
                <div className="pt-1 space-y-2.5 border-t border-white/[0.06]">
                  <label className="block text-[11px] uppercase tracking-wider text-gold-400/90">
                    {zh ? '出生地城市（自動計算經緯度真太陽時與上升星座）' : 'Birthplace City (True Solar Time & Ascendant)'}
                  </label>
                  <input
                    type="text"
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    placeholder={zh ? '搜尋全球城市：舊金山 / 紐約 / 香港 / 倫敦 / 北京…' : 'Search 76+ cities: San Francisco, NYC, London, HK, Taipei...'}
                    className="w-full bg-void-lighter border border-white/[0.09] rounded-xl px-3 py-2 text-xs text-xuan placeholder-xuan-dim/50 focus:border-gold-500/60 focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                    {filteredCities.map((c) => (
                      <button
                        key={c.key}
                        type="button"
                        onClick={() => {
                          setCityKey(c.key);
                          setTimeBasis('true-solar');
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] border transition-all ${
                          cityKey === c.key
                            ? 'bg-gold-500/18 border-gold-500/55 text-gold-300'
                            : 'bg-void/60 border-white/[0.07] text-xuan-dim hover:text-xuan'
                        }`}
                      >
                        {zh ? `${c.zh} · ${c.regionZh}` : `${c.en} · ${c.regionEn}`}
                      </button>
                    ))}
                  </div>

                  {selectedCity && solarPreview && (
                    <div className="rounded-xl bg-gold-500/[0.06] border border-gold-500/20 p-3 text-[11px] space-y-1.5">
                      <div className="flex items-center justify-between text-gold-300 font-medium">
                        <span>
                          {zh ? `${selectedCity.zh}` : selectedCity.en} ({selectedCity.lat.toFixed(1)}°N, {selectedCity.lon.toFixed(1)}°E)
                        </span>
                        <span className="font-mono">
                          {solarPreview.totalOffsetMinutes >= 0 ? '+' : ''}{solarPreview.totalOffsetMinutes} min
                        </span>
                      </div>
                      <p className="text-xuan-muted leading-relaxed">
                        {zh
                          ? `真太陽時校正後排盤時刻：${solarPreview.adjustedTimeLabel.split(' ')[1]}（經度差 ${solarPreview.longitudeMinutes}m · 均時差 ${solarPreview.equationOfTimeMinutes}m${solarPreview.dstAdjustmentMinutes ? ` · 夏令時剝離 ${solarPreview.dstAdjustmentMinutes}m` : ''}）`
                          : `True Solar Time: ${solarPreview.adjustedTimeLabel.split(' ')[1]} (Lon ${solarPreview.longitudeMinutes}m · EoT ${solarPreview.equationOfTimeMinutes}m${solarPreview.dstAdjustmentMinutes ? ` · DST ${solarPreview.dstAdjustmentMinutes}m` : ''})`}
                      </p>
                      <label className="flex items-center gap-2 text-xuan-dim pt-0.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={timeBasis === 'true-solar'}
                          onChange={(e) => setTimeBasis(e.target.checked ? 'true-solar' : 'standard')}
                          className="accent-[#C9A96E]"
                        />
                        <span>{zh ? '啟用真太陽時精密校準（子平推薦）' : 'Apply True Solar Time calibration (recommended)'}</span>
                      </label>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setLoadingProgress(0);
                goTo(3);
              }}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-gold-600 via-gold-400 to-gold-600 text-void font-semibold text-sm tracking-[0.12em] uppercase glow-gold-soft press-effect"
            >
              {zh ? '凝聚本命星盤與守護靈' : 'Awaken Guardian & Cast Dual Chart'}
            </button>
          </div>
        )}

        {/* STEP 3: Elemental Particle Awakening Ceremony */}
        {step === 3 && (
          <div className="text-center max-w-md w-full mx-auto">
            <div className="flex justify-center mb-5">
              <ElementalParticleCanvas element="Gold" intensity={1.6 + loadingProgress / 80} size={230} />
            </div>
            <p className="text-[11px] tracking-[0.26em] uppercase text-gold-400 mb-2">
              {loadingProgress < 100
                ? (zh ? '正在排定四柱節氣與黃道十星…' : 'CASTING FOUR PILLARS & EPHEMERIS...')
                : (zh ? '本命雙盤已鎖定' : 'COORDINATES LOCKED')}
            </p>
            <h2 className="font-display text-3xl text-gradient-gold mb-3">
              {loadingProgress < 45
                ? (zh ? '剝離歷史夏令時與均時差偏移' : 'Calibrating Equation of Time & Solar Terms')
                : loadingProgress < 85
                  ? (zh ? '推演十年大運起伏與實時行運相位' : 'Mapping 80-Year Decade Arcs & Live Transits')
                  : (zh ? '《當下氣機證據圖譜》已凝成' : 'East × West Evidence Graph Ready')}
            </h2>
            <div className="w-60 mx-auto h-1 rounded-full overflow-hidden bg-white/[0.06] mb-7">
              <div
                className="h-full bg-gradient-to-r from-gold-700 via-gold-400 to-xuan transition-all duration-150"
                style={{ width: `${loadingProgress}%` }}
              />
            </div>

            {loadingProgress >= 100 && (
              <button
                type="button"
                onClick={finishOnboarding}
                className="px-10 py-4 rounded-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-600 text-void font-semibold text-sm tracking-[0.14em] uppercase glow-gold press-effect fade-in"
              >
                {zh ? '展卷查看本命全息圖譜' : 'Reveal Your Natal Atlas'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
