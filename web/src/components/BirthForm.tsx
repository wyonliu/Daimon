'use client';

import { useState, useMemo } from 'react';
import { useLocale } from '@/components/LocaleProvider';
import { searchCities, findCity } from '@/lib/bazi/cities';
import { previewTrueSolarTime } from '@/lib/bazi/calculator';
import TactileBirthPicker from './TactileBirthPicker';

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

  const selectedCity = useMemo(() => findCity(cityKey), [cityKey]);
  const filteredCities = useMemo(() => searchCities(cityQuery, 6), [cityQuery]);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!year || !month || !day) return;
    navigator.vibrate?.(10);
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

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-lg mx-auto space-y-5 glass-card rounded-2xl p-5 sm:p-6 slide-up bilingual-copy">
      <div>
        <label className="block text-[11px] uppercase tracking-[0.18em] text-gold-400 mb-2 font-medium">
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
        <label className="block text-[11px] uppercase tracking-[0.18em] text-gold-400 mb-2 font-medium">
          {t('form.gender')} <span className="text-xuan-dim text-[11px] normal-case">{t('form.gender.note')}</span>
        </label>
        <div className="grid grid-cols-2 gap-2.5">
          {(['female', 'male'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => {
                navigator.vibrate?.(6);
                setGender(g);
              }}
              className={`min-h-[44px] py-2.5 rounded-xl text-xs font-medium tracking-wider transition-all border press-effect ${
                gender === g
                  ? 'bg-gold-500/16 border-gold-500/50 text-gold-300'
                  : 'bg-void-lighter border-white/[0.08] text-xuan-muted hover:border-gold-500/25'
              }`}
            >
              {t(`form.gender.${g}`)}
            </button>
          ))}
        </div>
      </div>

      <TactileBirthPicker
        year={Number(year) || 1996}
        month={Number(month) || 6}
        day={Number(day) || 15}
        hour={hour === '' ? null : Number(hour)}
        minute={Number(minute) || 0}
        zh={zh}
        onChangeDate={(y, m, d) => {
          setYear(String(y));
          setMonth(String(m));
          setDay(String(d));
        }}
        onChangeTime={(h, min) => {
          setHour(h === null ? '' : String(h));
          setMinute(String(min));
        }}
      />

      {hour !== '' && (
        <div className="rounded-2xl border border-white/10 bg-void/70 p-3.5 space-y-2.5">
          <label className="block text-[11px] tracking-[0.18em] uppercase text-gold-400/85">
            {zh ? '出生地城市 · 真太陽時與上升宮位校準' : 'BIRTHPLACE CITY · TRUE SOLAR & ASCENDANT'}
          </label>
          <input
            type="text"
            value={cityQuery}
            onChange={(e) => setCityQuery(e.target.value)}
            placeholder={zh ? '搜索城市（如：香港 / 台北 / New York / London）' : 'Search city (e.g. San Francisco, New York, London, Hong Kong)'}
            className="w-full bg-void border border-white/10 rounded-xl px-3 py-2 text-xs text-paper-100 placeholder-paper-300/40 focus:border-gold-500 focus:outline-none"
          />
          <div className="flex flex-wrap gap-1.5">
            {filteredCities.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => {
                  navigator.vibrate?.(5);
                  setCityKey(c.key);
                  setCityQuery('');
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] border transition-all press-effect ${
                  cityKey === c.key
                    ? 'border-gold-400 bg-gold-500/20 text-gold-200 font-medium'
                    : 'border-white/10 text-paper-300/65'
                }`}
              >
                {zh ? c.zh : c.en}
              </button>
            ))}
          </div>

          {selectedCity && solarPreview && (
            <div className="text-[11px] text-xuan-muted pt-2 border-t border-white/[0.06] space-y-1.5">
              <div className="flex justify-between text-gold-300">
                <span>
                  {zh ? `${selectedCity.zh} 真太陽時校準` : `${selectedCity.en} True Solar Calibration`}
                </span>
                <span className="font-mono">
                  {solarPreview.adjustedTimeLabel.split(' ')[1]} ({solarPreview.totalOffsetMinutes >= 0 ? '+' : ''}
                  {solarPreview.totalOffsetMinutes}m)
                </span>
              </div>
              <label className="flex items-center gap-2 text-xuan-dim cursor-pointer">
                <input
                  type="checkbox"
                  checked={timeBasis === 'true-solar'}
                  onChange={(e) => setTimeBasis(e.target.checked ? 'true-solar' : 'standard')}
                  className="accent-[#C9A96E]"
                />
                <span>{zh ? '啟用均時差與歷史夏令時天文校準' : 'Apply Equation of Time & historical DST calibration'}</span>
              </label>
            </div>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !year || !month || !day}
        className="w-full min-h-[52px] py-3.5 rounded-2xl font-semibold text-sm tracking-[0.12em] uppercase transition-all disabled:opacity-40 bg-gradient-to-r from-[#C9A96E] via-[#DEC18B] to-[#B89456] text-[#09090B] glow-gold press-effect"
      >
        {loading ? '…' : t('form.submit')}
      </button>

      <p className="text-center text-[11px] text-xuan-dim leading-relaxed">
        {t('form.privacy')}
      </p>
    </form>
  );
}
