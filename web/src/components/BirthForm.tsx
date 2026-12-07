'use client';

import { useState, useMemo } from 'react';
import { useLocale } from '@/components/LocaleProvider';
import { searchCities, findCity } from '@/lib/bazi/cities';
import { previewTrueSolarTime } from '@/lib/bazi/calculator';

export interface BirthFormData {
  year: number;
  month: number;
  day: number;
  hour: number | null;
  minute: number;
  name: string;
  gender: 'male' | 'female';
  cityKey?: string;
  latitude?: number;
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
  const { t, locale } = useLocale();
  const zh = locale === 'zh-TW';

  const [name, setName] = useState('');
  const [year, setYear] = useState('1996');
  const [month, setMonth] = useState('6');
  const [day, setDay] = useState('15');
  const [hour, setHour] = useState('');
  const [minute, setMinute] = useState('0');
  const [cityQuery, setCityQuery] = useState('');
  const [cityKey, setCityKey] = useState('sanfrancisco');
  const [timeBasis, setTimeBasis] = useState<'standard' | 'true-solar'>('true-solar');
  const [gender, setGender] = useState<'male' | 'female'>('female');
  const [showHour, setShowHour] = useState(true);

  const selectedCity = useMemo(() => findCity(cityKey), [cityKey]);
  const filteredCities = useMemo(() => searchCities(cityQuery, 8), [cityQuery]);

  const solarPreview = useMemo(() => {
    if (hour === '' || !selectedCity || !year || !month || !day) return null;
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

  const hours = Array.from({ length: 24 }, (_, i) => {
    const label = `${String(i).padStart(2, '0')}:00`;
    const shichen = ['子', '丑', '丑', '寅', '寅', '卯', '卯', '辰', '辰', '巳', '巳', '午', '午', '未', '未', '申', '申', '酉', '酉', '戌', '戌', '亥', '亥', '子'];
    const shichenEn = ['Zi', 'Chou', 'Chou', 'Yin', 'Yin', 'Mao', 'Mao', 'Chen', 'Chen', 'Si', 'Si', 'Wu', 'Wu', 'Wei', 'Wei', 'Shen', 'Shen', 'You', 'You', 'Xu', 'Xu', 'Hai', 'Hai', 'Zi'];
    return { value: String(i), label: zh ? `${label} (${shichen[i]}時)` : `${label} (${shichenEn[i]})` };
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!year || !month || !day) return;
    onSubmit({
      year: parseInt(year),
      month: parseInt(month),
      day: parseInt(day),
      hour: hour !== '' ? parseInt(hour) : null,
      minute: hour !== '' ? parseInt(minute) : 0,
      name: name.trim() || (zh ? '行者' : 'Seeker'),
      gender,
      cityKey: hour !== '' ? selectedCity?.key : undefined,
      latitude: hour !== '' ? selectedCity?.lat : undefined,
      longitude: hour !== '' ? selectedCity?.lon : undefined,
      tzMeridian: hour !== '' ? selectedCity?.tz : undefined,
      timeZone: hour !== '' ? selectedCity?.timeZone : undefined,
      timeBasis: hour !== '' && selectedCity ? timeBasis : 'standard',
    });
  };

  const currentYear = new Date().getFullYear();

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-lg mx-auto space-y-5 glass-card rounded-2xl p-6 slide-up bilingual-copy">
      <div>
        <label className="block text-xs uppercase tracking-wider text-gold-400 mb-2 font-medium">
          {t('form.name')} <span className="text-xuan-dim">{t('form.name.optional')}</span>
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t('form.name.placeholder')}
          className="w-full bg-void-lighter border border-white/[0.09] rounded-xl px-4 py-3 text-sm text-xuan placeholder-xuan-dim/50 focus:border-gold-500/60 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-gold-400 mb-2 font-medium">
          {t('form.gender')} <span className="text-xuan-dim text-[11px] normal-case">{t('form.gender.note')}</span>
        </label>
        <div className="grid grid-cols-2 gap-3">
          {(['female', 'male'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGender(g)}
              className={`py-2.5 rounded-xl text-xs font-medium tracking-wider transition-all border press-effect ${
                gender === g
                  ? 'bg-gold-500/14 border-gold-500/50 text-gold-300'
                  : 'bg-void-lighter border-white/[0.08] text-xuan-muted hover:border-gold-500/25'
              }`}
            >
              {t(`form.gender.${g}`)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-gold-400 mb-2 font-medium">
          {t('form.dob')}
        </label>
        <div className="grid grid-cols-3 gap-2.5">
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            required
            className="bg-void-lighter border border-white/[0.09] rounded-xl px-3 py-3 text-sm text-xuan focus:border-gold-500/60 focus:outline-none"
          >
            {Array.from({ length: 100 }, (_, i) => currentYear - i).map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            required
            className="bg-void-lighter border border-white/[0.09] rounded-xl px-3 py-3 text-sm text-xuan focus:border-gold-500/60 focus:outline-none"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>{String(m).padStart(2, '0')}</option>
            ))}
          </select>
          <select
            value={day}
            onChange={(e) => setDay(e.target.value)}
            required
            className="bg-void-lighter border border-white/[0.09] rounded-xl px-3 py-3 text-sm text-xuan focus:border-gold-500/60 focus:outline-none"
          >
            {Array.from({ length: getDaysInMonth() }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>{String(d).padStart(2, '0')}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <button
          type="button"
          onClick={() => setShowHour(!showHour)}
          className="text-xs text-xuan-muted hover:text-gold-400 transition-colors flex items-center gap-2"
        >
          <span>{showHour ? '▾' : '▸'}</span>
          <span>{t('form.hour.toggle')}</span>
        </button>

        {showHour && (
          <div className="mt-3 space-y-3 fade-in">
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={hour}
                onChange={(e) => setHour(e.target.value)}
                className="bg-void-lighter border border-white/[0.09] rounded-xl px-3 py-2.5 text-xs sm:text-sm text-xuan focus:border-gold-500/60 focus:outline-none"
              >
                <option value="">{t('form.hour.unknown')}</option>
                {hours.map((h) => (
                  <option key={h.value} value={h.value}>{h.label}</option>
                ))}
              </select>
              <select
                value={minute}
                onChange={(e) => setMinute(e.target.value)}
                disabled={hour === ''}
                aria-label="Birth Minute"
                className="bg-void-lighter border border-white/[0.09] rounded-xl px-3 py-2.5 text-xs sm:text-sm text-xuan focus:border-gold-500/60 focus:outline-none disabled:opacity-35"
              >
                {Array.from({ length: 60 }, (_, value) => (
                  <option key={value} value={value}>{String(value).padStart(2, '0')}{zh ? ' 分' : ' min'}</option>
                ))}
              </select>
            </div>

            {hour !== '' && (
              <div className="rounded-xl border border-white/[0.07] bg-void/60 p-3.5 space-y-2.5">
                <input
                  type="text"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder={zh ? '搜尋出生地城市（76+ 全球城市）…' : 'Search birthplace city (76+ global cities)...'}
                  className="w-full bg-void-lighter border border-white/[0.09] rounded-lg px-3 py-2 text-xs text-xuan placeholder-xuan-dim/50 focus:border-gold-500/60 focus:outline-none"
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
                      className={`px-2.5 py-1 rounded-md text-[11px] border transition-all ${
                        cityKey === c.key
                          ? 'bg-gold-500/18 border-gold-500/55 text-gold-300'
                          : 'border-white/[0.07] text-xuan-dim hover:text-xuan'
                      }`}
                    >
                      {zh ? c.zh : c.en}
                    </button>
                  ))}
                </div>

                {selectedCity && solarPreview && (
                  <div className="text-[11px] text-xuan-muted pt-1 border-t border-white/[0.05] space-y-1">
                    <div className="flex justify-between text-gold-300">
                      <span>{zh ? `${selectedCity.zh} 真太陽時` : `${selectedCity.en} True Solar`}</span>
                      <span className="font-mono">{solarPreview.adjustedTimeLabel.split(' ')[1]} ({solarPreview.totalOffsetMinutes >= 0 ? '+' : ''}{solarPreview.totalOffsetMinutes}m)</span>
                    </div>
                    <label className="flex items-center gap-2 text-xuan-dim cursor-pointer">
                      <input
                        type="checkbox"
                        checked={timeBasis === 'true-solar'}
                        onChange={(e) => setTimeBasis(e.target.checked ? 'true-solar' : 'standard')}
                        className="accent-[#C9A96E]"
                      />
                      <span>{zh ? '啟用真太陽時與歷史夏令時校準' : 'Apply True Solar Time & historical DST correction'}</span>
                    </label>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={loading || !year || !month || !day}
        className="w-full py-4 rounded-xl font-semibold text-sm tracking-[0.12em] uppercase transition-all disabled:opacity-40 bg-gradient-to-r from-gold-600 via-gold-400 to-gold-600 text-void glow-gold-soft hover:glow-gold press-effect"
      >
        {loading ? '...' : t('form.submit')}
      </button>

      <p className="text-center text-[11px] text-xuan-dim leading-relaxed">
        {t('form.privacy')}
      </p>
    </form>
  );
}
