/**
 * Global Spatiotemporal City Atlas for Daimon 0.9.0
 *
 * Provides:
 * - `lat`: Latitude (°N positive, °S negative) — required for Ascendant (ASC), Midheaven (MC) & Placidus houses
 * - `lon`: Longitude (°E positive, °W negative) — required for True Solar Time & Local Sidereal Time
 * - `tz`: Standard clock meridian (°E positive, °W negative)
 * - `timeZone`: IANA historical timezone (strips historical DST / wartime shifts automatically)
 */

export interface City {
  key: string;
  zh: string;
  en: string;
  regionZh: string;
  regionEn: string;
  lat: number;
  lon: number;
  tz: number;
  timeZone: string;
  aliases?: string[];
}

export const CITIES: City[] = [
  // North America — US & Canada (Primary English + Diaspora Market)
  { key: 'sanfrancisco', zh: '舊金山', en: 'San Francisco', regionZh: '美國加州', regionEn: 'CA, USA', lat: 37.7749, lon: -122.4194, tz: -120, timeZone: 'America/Los_Angeles', aliases: ['sf', 'bay area', '三藩市', '旧金山'] },
  { key: 'newyork', zh: '紐約', en: 'New York', regionZh: '美國紐約州', regionEn: 'NY, USA', lat: 40.7128, lon: -74.0060, tz: -75, timeZone: 'America/New_York', aliases: ['nyc', 'manhattan', 'brooklyn', '纽约'] },
  { key: 'losangeles', zh: '洛杉磯', en: 'Los Angeles', regionZh: '美國加州', regionEn: 'CA, USA', lat: 34.0522, lon: -118.2437, tz: -120, timeZone: 'America/Los_Angeles', aliases: ['la', 'irvine', 'pasadena', '洛杉矶'] },
  { key: 'sanjose', zh: '聖荷西', en: 'San Jose', regionZh: '美國加州', regionEn: 'CA, USA', lat: 37.3382, lon: -121.8863, tz: -120, timeZone: 'America/Los_Angeles', aliases: ['silicon valley', 'cupertino', 'palo alto', '圣何塞', '硅谷'] },
  { key: 'seattle', zh: '西雅圖', en: 'Seattle', regionZh: '美國華盛頓州', regionEn: 'WA, USA', lat: 47.6062, lon: -122.3321, tz: -120, timeZone: 'America/Los_Angeles', aliases: ['bellevue', '西雅图'] },
  { key: 'chicago', zh: '芝加哥', en: 'Chicago', regionZh: '美國伊利諾州', regionEn: 'IL, USA', lat: 41.8781, lon: -87.6298, tz: -90, timeZone: 'America/Chicago', aliases: ['ord'] },
  { key: 'boston', zh: '波士頓', en: 'Boston', regionZh: '美國麻州', regionEn: 'MA, USA', lat: 42.3601, lon: -71.0589, tz: -75, timeZone: 'America/New_York', aliases: ['cambridge', '波士顿'] },
  { key: 'austin', zh: '奧斯汀', en: 'Austin', regionZh: '美國德州', regionEn: 'TX, USA', lat: 30.2672, lon: -97.7431, tz: -90, timeZone: 'America/Chicago', aliases: ['atx', '奥斯汀'] },
  { key: 'houston', zh: '休士頓', en: 'Houston', regionZh: '美國德州', regionEn: 'TX, USA', lat: 29.7604, lon: -95.3698, tz: -90, timeZone: 'America/Chicago', aliases: ['休斯顿'] },
  { key: 'dallas', zh: '達拉斯', en: 'Dallas', regionZh: '美國德州', regionEn: 'TX, USA', lat: 32.7767, lon: -96.7970, tz: -90, timeZone: 'America/Chicago', aliases: ['dfw', '达拉斯'] },
  { key: 'miami', zh: '邁阿密', en: 'Miami', regionZh: '美國佛州', regionEn: 'FL, USA', lat: 25.7617, lon: -80.1918, tz: -75, timeZone: 'America/New_York', aliases: ['迈阿密'] },
  { key: 'washingtondc', zh: '華盛頓', en: 'Washington, D.C.', regionZh: '美國哥倫比亞特區', regionEn: 'DC, USA', lat: 38.9072, lon: -77.0369, tz: -75, timeZone: 'America/New_York', aliases: ['dc', '华盛顿'] },
  { key: 'atlanta', zh: '亞特蘭大', en: 'Atlanta', regionZh: '美國喬治亞州', regionEn: 'GA, USA', lat: 33.7490, lon: -84.3880, tz: -75, timeZone: 'America/New_York', aliases: ['亚特兰大'] },
  { key: 'denver', zh: '丹佛', en: 'Denver', regionZh: '美國科羅拉多州', regionEn: 'CO, USA', lat: 39.7392, lon: -104.9903, tz: -105, timeZone: 'America/Denver', aliases: [] },
  { key: 'honolulu', zh: '檀香山', en: 'Honolulu', regionZh: '美國夏威夷州', regionEn: 'HI, USA', lat: 21.3069, lon: -157.8583, tz: -150, timeZone: 'Pacific/Honolulu', aliases: ['hawaii', '夏威夷'] },
  { key: 'vancouver', zh: '溫哥華', en: 'Vancouver', regionZh: '加拿大卑詩省', regionEn: 'BC, Canada', lat: 49.2827, lon: -123.1207, tz: -120, timeZone: 'America/Vancouver', aliases: ['yvr', 'richmond', '温哥华'] },
  { key: 'toronto', zh: '多倫多', en: 'Toronto', regionZh: '加拿大安大略省', regionEn: 'ON, Canada', lat: 43.6532, lon: -79.3832, tz: -75, timeZone: 'America/Toronto', aliases: ['yyz', 'markham', '多伦多'] },
  { key: 'montreal', zh: '蒙特婁', en: 'Montreal', regionZh: '加拿大魁北克省', regionEn: 'QC, Canada', lat: 45.5017, lon: -73.5673, tz: -75, timeZone: 'America/Toronto', aliases: ['蒙特利尔'] },

  // UK & Europe
  { key: 'london', zh: '倫敦', en: 'London', regionZh: '英國', regionEn: 'United Kingdom', lat: 51.5074, lon: -0.1278, tz: 0, timeZone: 'Europe/London', aliases: ['ldn', 'uk', '伦敦'] },
  { key: 'manchester', zh: '曼徹斯特', en: 'Manchester', regionZh: '英國', regionEn: 'United Kingdom', lat: 53.4808, lon: -2.2426, tz: 0, timeZone: 'Europe/London', aliases: ['曼彻斯特'] },
  { key: 'edinburgh', zh: '愛丁堡', en: 'Edinburgh', regionZh: '英國蘇格蘭', regionEn: 'United Kingdom', lat: 55.9533, lon: -3.1883, tz: 0, timeZone: 'Europe/London', aliases: ['爱丁堡'] },
  { key: 'paris', zh: '巴黎', en: 'Paris', regionZh: '法國', regionEn: 'France', lat: 48.8566, lon: 2.3522, tz: 15, timeZone: 'Europe/Paris', aliases: [] },
  { key: 'berlin', zh: '柏林', en: 'Berlin', regionZh: '德國', regionEn: 'Germany', lat: 52.5200, lon: 13.4050, tz: 15, timeZone: 'Europe/Berlin', aliases: [] },
  { key: 'munich', zh: '慕尼黑', en: 'Munich', regionZh: '德國', regionEn: 'Germany', lat: 48.1351, lon: 11.5820, tz: 15, timeZone: 'Europe/Berlin', aliases: [] },
  { key: 'amsterdam', zh: '阿姆斯特丹', en: 'Amsterdam', regionZh: '荷蘭', regionEn: 'Netherlands', lat: 52.3676, lon: 4.9041, tz: 15, timeZone: 'Europe/Amsterdam', aliases: [] },
  { key: 'zurich', zh: '蘇黎世', en: 'Zurich', regionZh: '瑞士', regionEn: 'Switzerland', lat: 47.3769, lon: 8.5417, tz: 15, timeZone: 'Europe/Zurich', aliases: ['苏黎世'] },
  { key: 'milan', zh: '米蘭', en: 'Milan', regionZh: '義大利', regionEn: 'Italy', lat: 45.4642, lon: 9.1900, tz: 15, timeZone: 'Europe/Rome', aliases: ['米兰'] },
  { key: 'madrid', zh: '馬德里', en: 'Madrid', regionZh: '西班牙', regionEn: 'Spain', lat: 40.4168, lon: -3.7038, tz: 15, timeZone: 'Europe/Madrid', aliases: ['马德里'] },
  { key: 'dublin', zh: '都柏林', en: 'Dublin', regionZh: '愛爾蘭', regionEn: 'Ireland', lat: 53.3498, lon: -6.2603, tz: 0, timeZone: 'Europe/Dublin', aliases: [] },
  { key: 'stockholm', zh: '斯德哥爾摩', en: 'Stockholm', regionZh: '瑞典', regionEn: 'Sweden', lat: 59.3293, lon: 18.0686, tz: 15, timeZone: 'Europe/Stockholm', aliases: ['斯德哥尔摩'] },

  // Hong Kong, Macau, Taiwan & SE Asia
  { key: 'hongkong', zh: '香港', en: 'Hong Kong', regionZh: '香港', regionEn: 'Hong Kong', lat: 22.3193, lon: 114.1694, tz: 120, timeZone: 'Asia/Hong_Kong', aliases: ['hk', 'hkg', 'kowloon', 'central'] },
  { key: 'macau', zh: '澳門', en: 'Macau', regionZh: '澳門', regionEn: 'Macau', lat: 22.1987, lon: 113.5439, tz: 120, timeZone: 'Asia/Macau', aliases: ['澳门'] },
  { key: 'taipei', zh: '台北', en: 'Taipei', regionZh: '台灣', regionEn: 'Taiwan', lat: 25.0330, lon: 121.5654, tz: 120, timeZone: 'Asia/Taipei', aliases: ['tpe', '臺北'] },
  { key: 'taichung', zh: '台中', en: 'Taichung', regionZh: '台灣', regionEn: 'Taiwan', lat: 24.1477, lon: 120.6736, tz: 120, timeZone: 'Asia/Taipei', aliases: ['臺中'] },
  { key: 'kaohsiung', zh: '高雄', en: 'Kaohsiung', regionZh: '台灣', regionEn: 'Taiwan', lat: 22.6273, lon: 120.3014, tz: 120, timeZone: 'Asia/Taipei', aliases: [] },
  { key: 'singapore', zh: '新加坡', en: 'Singapore', regionZh: '新加坡', regionEn: 'Singapore', lat: 1.3521, lon: 103.8198, tz: 120, timeZone: 'Asia/Singapore', aliases: ['sg', 'sin', '星洲'] },
  { key: 'kl', zh: '吉隆坡', en: 'Kuala Lumpur', regionZh: '馬來西亞', regionEn: 'Malaysia', lat: 3.1390, lon: 101.6869, tz: 120, timeZone: 'Asia/Kuala_Lumpur', aliases: ['kul', 'malaysia'] },
  { key: 'penang', zh: '檳城', en: 'Penang', regionZh: '馬來西亞', regionEn: 'Malaysia', lat: 5.4164, lon: 100.3327, tz: 120, timeZone: 'Asia/Kuala_Lumpur', aliases: ['槟城', 'george town'] },
  { key: 'johorbahru', zh: '新山', en: 'Johor Bahru', regionZh: '馬來西亞', regionEn: 'Malaysia', lat: 1.4927, lon: 103.7414, tz: 120, timeZone: 'Asia/Kuala_Lumpur', aliases: ['jb'] },
  { key: 'bangkok', zh: '曼谷', en: 'Bangkok', regionZh: '泰國', regionEn: 'Thailand', lat: 13.7563, lon: 100.5018, tz: 105, timeZone: 'Asia/Bangkok', aliases: ['bkk'] },
  { key: 'jakarta', zh: '雅加達', en: 'Jakarta', regionZh: '印尼', regionEn: 'Indonesia', lat: -6.2088, lon: 106.8456, tz: 105, timeZone: 'Asia/Jakarta', aliases: ['雅加达'] },
  { key: 'manila', zh: '馬尼拉', en: 'Manila', regionZh: '菲律賓', regionEn: 'Philippines', lat: 14.5995, lon: 120.9842, tz: 120, timeZone: 'Asia/Manila', aliases: ['马尼拉'] },
  { key: 'hochiminh', zh: '胡志明市', en: 'Ho Chi Minh City', regionZh: '越南', regionEn: 'Vietnam', lat: 10.8231, lon: 106.6297, tz: 105, timeZone: 'Asia/Ho_Chi_Minh', aliases: ['saigon', '西贡'] },

  // East Asia — Japan & Korea
  { key: 'tokyo', zh: '東京', en: 'Tokyo', regionZh: '日本', regionEn: 'Japan', lat: 35.6762, lon: 139.6503, tz: 135, timeZone: 'Asia/Tokyo', aliases: ['tyo', '东京'] },
  { key: 'osaka', zh: '大阪', en: 'Osaka', regionZh: '日本', regionEn: 'Japan', lat: 34.6937, lon: 135.5023, tz: 135, timeZone: 'Asia/Tokyo', aliases: ['kyoto', '京都'] },
  { key: 'seoul', zh: '首爾', en: 'Seoul', regionZh: '韓國', regionEn: 'South Korea', lat: 37.5665, lon: 126.9780, tz: 135, timeZone: 'Asia/Seoul', aliases: ['icn', '首尔'] },

  // Mainland Birthplace Coordinates (for Diaspora Birth Chart Calibration)
  { key: 'beijing', zh: '北京', en: 'Beijing', regionZh: '中國華北', regionEn: 'China', lat: 39.9042, lon: 116.4074, tz: 120, timeZone: 'Asia/Shanghai', aliases: ['peking', 'pek'] },
  { key: 'shanghai', zh: '上海', en: 'Shanghai', regionZh: '中國華東', regionEn: 'China', lat: 31.2304, lon: 121.4737, tz: 120, timeZone: 'Asia/Shanghai', aliases: ['sha', 'pvg'] },
  { key: 'shenzhen', zh: '深圳', en: 'Shenzhen', regionZh: '中國華南', regionEn: 'China', lat: 22.5431, lon: 114.0579, tz: 120, timeZone: 'Asia/Shanghai', aliases: ['szx'] },
  { key: 'guangzhou', zh: '廣州', en: 'Guangzhou', regionZh: '中國華南', regionEn: 'China', lat: 23.1291, lon: 113.2644, tz: 120, timeZone: 'Asia/Shanghai', aliases: ['canton', '广州'] },
  { key: 'hangzhou', zh: '杭州', en: 'Hangzhou', regionZh: '中國華東', regionEn: 'China', lat: 30.2741, lon: 120.1551, tz: 120, timeZone: 'Asia/Shanghai', aliases: [] },
  { key: 'nanjing', zh: '南京', en: 'Nanjing', regionZh: '中國華東', regionEn: 'China', lat: 32.0603, lon: 118.7969, tz: 120, timeZone: 'Asia/Shanghai', aliases: [] },
  { key: 'suzhou', zh: '蘇州', en: 'Suzhou', regionZh: '中國華東', regionEn: 'China', lat: 31.2989, lon: 120.5853, tz: 120, timeZone: 'Asia/Shanghai', aliases: ['苏州'] },
  { key: 'chengdu', zh: '成都', en: 'Chengdu', regionZh: '中國西南', regionEn: 'China', lat: 30.5728, lon: 104.0668, tz: 120, timeZone: 'Asia/Shanghai', aliases: ['ctu'] },
  { key: 'chongqing', zh: '重慶', en: 'Chongqing', regionZh: '中國西南', regionEn: 'China', lat: 29.5630, lon: 106.5516, tz: 120, timeZone: 'Asia/Shanghai', aliases: ['重庆'] },
  { key: 'wuhan', zh: '武漢', en: 'Wuhan', regionZh: '中國華中', regionEn: 'China', lat: 30.5928, lon: 114.3055, tz: 120, timeZone: 'Asia/Shanghai', aliases: ['武汉'] },
  { key: 'xian', zh: '西安', en: "Xi'an", regionZh: '中國西北', regionEn: 'China', lat: 34.3416, lon: 108.9398, tz: 120, timeZone: 'Asia/Shanghai', aliases: ['xian'] },
  { key: 'tianjin', zh: '天津', en: 'Tianjin', regionZh: '中國華北', regionEn: 'China', lat: 39.3434, lon: 117.3616, tz: 120, timeZone: 'Asia/Shanghai', aliases: [] },
  { key: 'qingdao', zh: '青島', en: 'Qingdao', regionZh: '中國華東', regionEn: 'China', lat: 36.0671, lon: 120.3826, tz: 120, timeZone: 'Asia/Shanghai', aliases: ['青岛'] },
  { key: 'shenyang', zh: '瀋陽', en: 'Shenyang', regionZh: '中國東北', regionEn: 'China', lat: 41.8057, lon: 123.4315, tz: 120, timeZone: 'Asia/Shanghai', aliases: ['沈阳'] },
  { key: 'harbin', zh: '哈爾濱', en: 'Harbin', regionZh: '中國東北', regionEn: 'China', lat: 45.8038, lon: 126.5349, tz: 120, timeZone: 'Asia/Shanghai', aliases: ['哈尔滨'] },
  { key: 'changsha', zh: '長沙', en: 'Changsha', regionZh: '中國華中', regionEn: 'China', lat: 28.2282, lon: 112.9388, tz: 120, timeZone: 'Asia/Shanghai', aliases: ['长沙'] },
  { key: 'zhengzhou', zh: '鄭州', en: 'Zhengzhou', regionZh: '中國中原', regionEn: 'China', lat: 34.7466, lon: 113.6253, tz: 120, timeZone: 'Asia/Shanghai', aliases: ['郑州'] },
  { key: 'xiayi', zh: '夏邑', en: 'Xiayi', regionZh: '中國中原', regionEn: 'China', lat: 34.2388, lon: 116.1393, tz: 120, timeZone: 'Asia/Shanghai', aliases: ['shangqiu', '商丘'] },
  { key: 'fuzhou', zh: '福州', en: 'Fuzhou', regionZh: '中國東南', regionEn: 'China', lat: 26.0745, lon: 119.2965, tz: 120, timeZone: 'Asia/Shanghai', aliases: [] },
  { key: 'xiamen', zh: '廈門', en: 'Xiamen', regionZh: '中國東南', regionEn: 'China', lat: 24.4798, lon: 118.0894, tz: 120, timeZone: 'Asia/Shanghai', aliases: ['厦门', 'amoy'] },
  { key: 'kunming', zh: '昆明', en: 'Kunming', regionZh: '中國西南', regionEn: 'China', lat: 25.0389, lon: 102.7183, tz: 120, timeZone: 'Asia/Shanghai', aliases: [] },
  { key: 'wuwei', zh: '武威', en: 'Wuwei', regionZh: '中國西北', regionEn: 'China', lat: 37.9283, lon: 102.6349, tz: 120, timeZone: 'Asia/Shanghai', aliases: ['lanzhou', '兰州'] },
  { key: 'urumqi', zh: '烏魯木齊', en: 'Urumqi', regionZh: '中國西北', regionEn: 'China', lat: 43.8256, lon: 87.6168, tz: 120, timeZone: 'Asia/Shanghai', aliases: ['乌鲁木齐'] },

  // Oceania, Middle East & Global Hubs
  { key: 'sydney', zh: '悉尼', en: 'Sydney', regionZh: '澳洲', regionEn: 'NSW, Australia', lat: -33.8688, lon: 151.2093, tz: 150, timeZone: 'Australia/Sydney', aliases: ['syd', '雪梨'] },
  { key: 'melbourne', zh: '墨爾本', en: 'Melbourne', regionZh: '澳洲', regionEn: 'VIC, Australia', lat: -37.8136, lon: 144.9631, tz: 150, timeZone: 'Australia/Melbourne', aliases: ['mel', '墨尔本'] },
  { key: 'brisbane', zh: '布里斯本', en: 'Brisbane', regionZh: '澳洲', regionEn: 'QLD, Australia', lat: -27.4705, lon: 153.0260, tz: 150, timeZone: 'Australia/Brisbane', aliases: ['布里斯班'] },
  { key: 'auckland', zh: '奧克蘭', en: 'Auckland', regionZh: '紐西蘭', regionEn: 'New Zealand', lat: -36.8485, lon: 174.7633, tz: 180, timeZone: 'Pacific/Auckland', aliases: ['akl', '奥克兰'] },
  { key: 'dubai', zh: '杜拜', en: 'Dubai', regionZh: '阿聯酋', regionEn: 'UAE', lat: 25.2048, lon: 55.2708, tz: 60, timeZone: 'Asia/Dubai', aliases: ['dxb', '迪拜'] },
  { key: 'saopaulo', zh: '聖保羅', en: 'São Paulo', regionZh: '巴西', regionEn: 'Brazil', lat: -23.5505, lon: -46.6333, tz: -45, timeZone: 'America/Sao_Paulo', aliases: ['sao paulo', '圣保罗'] },
  { key: 'mexicocity', zh: '墨西哥城', en: 'Mexico City', regionZh: '墨西哥', regionEn: 'Mexico', lat: 19.4326, lon: -99.1332, tz: -90, timeZone: 'America/Mexico_City', aliases: ['cdmx'] },
];

export function findCity(key?: string | null): City | undefined {
  if (!key) return undefined;
  return CITIES.find((c) => c.key === key);
}

export function searchCities(query: string, limit = 12): City[] {
  const q = query.trim().toLowerCase();
  if (!q) return CITIES.slice(0, limit);
  const scored: { city: City; score: number }[] = [];
  for (const city of CITIES) {
    const fields = [
      city.en.toLowerCase(),
      city.zh.toLowerCase(),
      city.key,
      city.regionEn.toLowerCase(),
      city.regionZh.toLowerCase(),
      ...(city.aliases || []).map((a) => a.toLowerCase()),
    ];
    let best = 0;
    for (const f of fields) {
      if (f === q) best = Math.max(best, 100);
      else if (f.startsWith(q)) best = Math.max(best, 80);
      else if (f.includes(q)) best = Math.max(best, 50);
    }
    if (best > 0) scored.push({ city, score: best });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.city.en.localeCompare(b.city.en))
    .slice(0, limit)
    .map((s) => s.city);
}
