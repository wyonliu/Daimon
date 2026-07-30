'use client';

import { useState } from 'react';
import { useLocale } from '@/components/LocaleProvider';
import { CITIES } from '@/lib/bazi/cities';

export interface BirthFormData {
  year: number;
  month: number;
  day: number;
  hour: number | null;
  minute: number;
  name: string;
  gender: 'male' | 'female';
  cityKey?: string;
  longitude?: number;
  tzMeridian?: number;
  timeZone?: string;
  timeBasis: 'standard' | 'true-solar';
}

interface BirthFormProps {
  onSubmit: (data: BirthFormData) => void;
  loading: boolean;
}

export default function BirthForm({ onSubmit, loading }: BirthFormProps) {
  const { t } = useLocale();
  const [name, setName] = useState('');
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [day, setDay] = useState('');
  const [hour, setHour] = useState('');
  const [minute, setMinute] = useState('0');
  const [cityKey, setCityKey] = useState('');
  const [timeBasis, setTimeBasis] = useState<'standard' | 'true-solar'>('standard');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [showHour, setShowHour] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const markTouched = (field: string) => setTouched(prev => ({ ...prev, [field]: true }));

  const getDaysInMonth = () => {
    if (!year || !month) return 31;
    return new Date(parseInt(year), parseInt(month), 0).getDate();
  };

  const hours = Array.from({ length: 24 }, (_, i) => {
    const label = `${String(i).padStart(2, '0')}:00`;
    const shichen = ['\u5b50', '\u4e11', '\u4e11', '\u5bc5', '\u5bc5', '\u536f', '\u536f', '\u8fb0', '\u8fb0', '\u5df3', '\u5df3', '\u5348', '\u5348', '\u672a', '\u672a', '\u7533', '\u7533', '\u9149', '\u9149', '\u620c', '\u620c', '\u4ea5', '\u4ea5', '\u5b50'];
    return { value: i, label: `${label} (${shichen[i]}\u6642)` };
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!year || !month || !day) return;
    onSubmit({
      year: parseInt(year),
      month: parseInt(month),
      day: parseInt(day),
      hour: hour ? parseInt(hour) : null,
      minute: hour ? parseInt(minute) : 0,
      name: name || '求問者',
      gender,
      cityKey: cityKey || undefined,
      longitude: CITIES.find((city) => city.key === cityKey)?.lon,
      tzMeridian: CITIES.find((city) => city.key === cityKey)?.tz,
      timeZone: CITIES.find((city) => city.key === cityKey)?.timeZone,
      timeBasis: cityKey ? timeBasis : 'standard',
    });
  };

  const currentYear = new Date().getFullYear();

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-lg mx-auto space-y-6 slide-up">
      {/* Name */}
      <div>
        <label className="block text-sm text-gold-500 mb-2 font-medium">
          {t('form.name')} <span className="text-gray-500">{t('form.name.optional')}</span>
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t('form.name.placeholder')}
          className="w-full bg-void-lighter border border-gray-700 rounded-lg px-4 py-3 text-gray-200 placeholder-gray-600 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500/30 transition-colors"
        />
      </div>

      {/* Gender — needed for DaYun direction */}
      <div>
        <label className="block text-sm text-gold-500 mb-2 font-medium">
          {t('form.gender')} <span className="text-gray-500 text-xs">{t('form.gender.note')}</span>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setGender('male')}
            className={`py-2.5 rounded-lg text-sm font-medium transition-all duration-200 border press-effect ${
              gender === 'male'
                ? 'bg-gold-500/10 border-gold-500/40 text-gold-500 shadow-[0_0_10px_rgba(200,169,110,0.1)]'
                : 'bg-void-lighter border-gray-700 text-gray-400 hover:border-gray-600'
            }`}
          >
            {t('form.gender.male')}
          </button>
          <button
            type="button"
            onClick={() => setGender('female')}
            className={`py-2.5 rounded-lg text-sm font-medium transition-all duration-200 border press-effect ${
              gender === 'female'
                ? 'bg-gold-500/10 border-gold-500/40 text-gold-500 shadow-[0_0_10px_rgba(200,169,110,0.1)]'
                : 'bg-void-lighter border-gray-700 text-gray-400 hover:border-gray-600'
            }`}
          >
            {t('form.gender.female')}
          </button>
        </div>
      </div>

      {/* Date of Birth */}
      <div>
        <label className="block text-sm text-gold-500 mb-2 font-medium">
          {t('form.dob')} <span className="text-red-400">*</span>
        </label>
        <div className="grid grid-cols-3 gap-3">
          <div className="select-premium">
            <select
              value={year}
              onChange={(e) => { setYear(e.target.value); if (day && e.target.value && month && parseInt(day) > new Date(parseInt(e.target.value), parseInt(month), 0).getDate()) setDay(''); }}
              onBlur={() => markTouched('year')}
              required
              className={`w-full bg-void-lighter border rounded-lg px-3 py-3 text-gray-200 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500/30 transition-all duration-200 appearance-none cursor-pointer input-glow ${
                touched.year && !year ? 'border-red-500/50' : 'border-gray-700'
              }`}
            >
              <option value="">{t('form.year')}</option>
              {Array.from({ length: 100 }, (_, i) => currentYear - i).map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <div className="select-premium">
            <select
              value={month}
              onChange={(e) => { setMonth(e.target.value); if (day && year && e.target.value && parseInt(day) > new Date(parseInt(year), parseInt(e.target.value), 0).getDate()) setDay(''); }}
              onBlur={() => markTouched('month')}
              required
              className={`w-full bg-void-lighter border rounded-lg px-3 py-3 text-gray-200 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500/30 transition-all duration-200 appearance-none cursor-pointer input-glow ${
                touched.month && !month ? 'border-red-500/50' : 'border-gray-700'
              }`}
            >
              <option value="">{t('form.month')}</option>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>{String(m).padStart(2, '0')}</option>
              ))}
            </select>
          </div>
          <div className="select-premium">
            <select
              value={day}
              onChange={(e) => setDay(e.target.value)}
              onBlur={() => markTouched('day')}
              required
              className={`w-full bg-void-lighter border rounded-lg px-3 py-3 text-gray-200 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500/30 transition-all duration-200 appearance-none cursor-pointer input-glow ${
                touched.day && !day ? 'border-red-500/50' : 'border-gray-700'
              }`}
            >
              <option value="">{t('form.day')}</option>
              {Array.from({ length: getDaysInMonth() }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>{String(d).padStart(2, '0')}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Birth Hour Toggle */}
      <div>
        <button
          type="button"
          onClick={() => setShowHour(!showHour)}
          className="text-sm text-gray-400 hover:text-gold-500 transition-colors flex items-center gap-2"
        >
          <svg className={`w-4 h-4 transition-transform ${showHour ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          {t('form.hour.toggle')}
        </button>

        {showHour && (
          <div className="mt-3 fade-in">
            <label className="block text-sm text-gold-500 mb-2 font-medium">
              {t('form.hour')} {t('form.hour.shichen') && <span className="text-gray-500">{t('form.hour.shichen')}</span>}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div className="select-premium"><select
                value={hour}
                onChange={(e) => setHour(e.target.value)}
                className="w-full bg-void-lighter border border-gray-700 rounded-lg px-3 py-3 text-gray-200 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500/30 transition-colors appearance-none cursor-pointer input-glow"
              >
                <option value="">{t('form.hour.unknown')}</option>
                {hours.map((h) => (
                  <option key={h.value} value={h.value}>{h.label}</option>
                ))}
              </select></div>
              <div className="select-premium"><select
                value={minute}
                onChange={(e) => setMinute(e.target.value)}
                disabled={!hour}
                aria-label="出生分鐘"
                className="w-full bg-void-lighter border border-gray-700 rounded-lg px-3 py-3 text-gray-200 focus:border-gold-500 focus:outline-none disabled:opacity-40 appearance-none cursor-pointer input-glow"
              >
                {Array.from({ length: 60 }, (_, value) => (
                  <option key={value} value={value}>{String(value).padStart(2, '0')}分</option>
                ))}
              </select></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              請按出生證明輸入到分鐘；不知道時辰時不會推斷時柱。
            </p>

            {hour && (
              <div className="mt-4 space-y-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-400">出生城市<span className="text-gray-600">（建議）</span></label>
                  <div className="select-premium"><select
                    value={cityKey}
                    onChange={(e) => {
                      setCityKey(e.target.value);
                      setTimeBasis(e.target.value ? 'true-solar' : 'standard');
                    }}
                    className="w-full bg-void-lighter border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-200 focus:border-gold-500 focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value="">未提供，按出生地標準時間</option>
                    {CITIES.map((city) => <option key={city.key} value={city.key}>{city.zh}／{city.en}</option>)}
                  </select></div>
                </div>
                {cityKey && (
                  <label className="flex items-start gap-2 text-xs leading-relaxed text-gray-500">
                    <input type="checkbox" checked={timeBasis === 'true-solar'} onChange={(e) => setTimeBasis(e.target.checked ? 'true-solar' : 'standard')} className="mt-0.5 accent-[#c8a96e]" />
                    <span>採用真太陽時：先按歷史時區還原夏令時，再計入經度差與均時差；關閉後按還原後的標準時間排盤。</span>
                  </label>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading || !year || !month || !day}
        className="w-full py-4 rounded-lg font-semibold text-lg transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 hover:from-gold-600 hover:via-gold-400 hover:to-gold-600 text-void glow-gold-soft hover:glow-gold press-effect btn-shimmer"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="loading-dot w-2 h-2 bg-void rounded-full inline-block"></span>
            <span className="loading-dot w-2 h-2 bg-void rounded-full inline-block"></span>
            <span className="loading-dot w-2 h-2 bg-void rounded-full inline-block"></span>
          </span>
        ) : (
          t('form.submit')
        )}
      </button>

      <p className="text-center text-xs text-gray-600 tracking-wide">
        {t('form.privacy')}
      </p>
    </form>
  );
}
