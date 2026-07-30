/**
 * Birthplace presets for 真太阳时 (true solar time) correction.
 * `lon` = city longitude (°E positive, °W negative).
 * `tz`  = the standard meridian of the city's clock timezone (timezoneOffsetHours × 15),
 *         e.g. China/SG/MY clocks run on UTC+8 → 120°E even though the city sits elsewhere.
 * `timeZone` is an IANA historical zone. The engine uses it to remove historical
 * daylight-saving/civil-time shifts before applying true-solar correction.
 */
export interface City {
  key: string;
  zh: string;
  en: string;
  lon: number;
  tz: number;
  timeZone: string;
}

export const CITIES: City[] = [
  // Greater China
  { key: 'beijing', zh: '北京', en: 'Beijing', lon: 116.4, tz: 120, timeZone: 'Asia/Shanghai' },
  { key: 'xiayi', zh: '夏邑', en: 'Xiayi', lon: 116.1393, tz: 120, timeZone: 'Asia/Shanghai' },
  { key: 'shanghai', zh: '上海', en: 'Shanghai', lon: 121.5, tz: 120, timeZone: 'Asia/Shanghai' },
  { key: 'guangzhou', zh: '廣州', en: 'Guangzhou', lon: 113.3, tz: 120, timeZone: 'Asia/Shanghai' },
  { key: 'shenzhen', zh: '深圳', en: 'Shenzhen', lon: 114.1, tz: 120, timeZone: 'Asia/Shanghai' },
  { key: 'chengdu', zh: '成都', en: 'Chengdu', lon: 104.1, tz: 120, timeZone: 'Asia/Shanghai' },
  { key: 'wuwei', zh: '武威', en: 'Wuwei', lon: 102.6349, tz: 120, timeZone: 'Asia/Shanghai' },
  { key: 'xian', zh: '西安', en: "Xi'an", lon: 108.9, tz: 120, timeZone: 'Asia/Shanghai' },
  { key: 'urumqi', zh: '烏魯木齊', en: 'Urumqi', lon: 87.6, tz: 120, timeZone: 'Asia/Shanghai' },
  { key: 'hongkong', zh: '香港', en: 'Hong Kong', lon: 114.2, tz: 120, timeZone: 'Asia/Hong_Kong' },
  { key: 'taipei', zh: '台北', en: 'Taipei', lon: 121.5, tz: 120, timeZone: 'Asia/Taipei' },
  { key: 'kaohsiung', zh: '高雄', en: 'Kaohsiung', lon: 120.3, tz: 120, timeZone: 'Asia/Taipei' },
  // SE Asia diaspora
  { key: 'singapore', zh: '新加坡', en: 'Singapore', lon: 103.8, tz: 120, timeZone: 'Asia/Singapore' },
  { key: 'kl', zh: '吉隆坡', en: 'Kuala Lumpur', lon: 101.7, tz: 120, timeZone: 'Asia/Kuala_Lumpur' },
  { key: 'penang', zh: '檳城', en: 'Penang', lon: 100.3, tz: 120, timeZone: 'Asia/Kuala_Lumpur' },
  { key: 'jakarta', zh: '雅加達', en: 'Jakarta', lon: 106.8, tz: 105, timeZone: 'Asia/Jakarta' },
  { key: 'bangkok', zh: '曼谷', en: 'Bangkok', lon: 100.5, tz: 105, timeZone: 'Asia/Bangkok' },
  // East Asia
  { key: 'tokyo', zh: '東京', en: 'Tokyo', lon: 139.7, tz: 135, timeZone: 'Asia/Tokyo' },
  { key: 'seoul', zh: '首爾', en: 'Seoul', lon: 127.0, tz: 135, timeZone: 'Asia/Seoul' },
  // North America
  { key: 'newyork', zh: '紐約', en: 'New York', lon: -74.0, tz: -75, timeZone: 'America/New_York' },
  { key: 'toronto', zh: '多倫多', en: 'Toronto', lon: -79.4, tz: -75, timeZone: 'America/Toronto' },
  { key: 'sanfrancisco', zh: '舊金山', en: 'San Francisco', lon: -122.4, tz: -120, timeZone: 'America/Los_Angeles' },
  { key: 'losangeles', zh: '洛杉磯', en: 'Los Angeles', lon: -118.2, tz: -120, timeZone: 'America/Los_Angeles' },
  { key: 'vancouver', zh: '溫哥華', en: 'Vancouver', lon: -123.1, tz: -120, timeZone: 'America/Vancouver' },
  // Europe / Oceania
  { key: 'london', zh: '倫敦', en: 'London', lon: -0.1, tz: 0, timeZone: 'Europe/London' },
  { key: 'sydney', zh: '悉尼', en: 'Sydney', lon: 151.2, tz: 150, timeZone: 'Australia/Sydney' },
  { key: 'melbourne', zh: '墨爾本', en: 'Melbourne', lon: 144.9, tz: 150, timeZone: 'Australia/Melbourne' },
];
