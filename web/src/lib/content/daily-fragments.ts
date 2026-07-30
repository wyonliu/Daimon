/**
 * Daimon Content Layer — 每日指引人工精写片段库
 *
 * 学自 Co-Star 的"人写片段 + 计算组合"：品牌声音不交给大模型即兴发挥。
 * 库中每条都由人写定调——温暖但不讨好、明确但不替用户做决定、
 * 不制造恐惧、不给医疗/投资建议、不做确定性预言。
 *
 * AI 层的职责被收窄为：以本库片段为锚做个性化串接（见 daily-prompt）。
 *
 * 键 = 流日天干对本命日主的十神。favorability 只改变语气倾向，不改变事实。
 */

export interface DailyFragment {
  tenGod: string;
  /** 一句话：今天最值得注意的现实主题 */
  theme: { zh: string; en: string };
  /** 宜做：一个具体可执行的动作 */
  action: { zh: string; en: string };
  /** 慎做：一个具体的回避点（非恐吓） */
  caution: { zh: string; en: string };
  /** 可验证观察点：晚间记录"准不准"时的对照问题 */
  observation: { zh: string; en: string };
}

export const DAILY_FRAGMENTS: Record<string, DailyFragment> = {
  '比肩': {
    tenGod: '比肩',
    theme: {
      zh: '今天的主題是「並肩」——同輩、同事、同行者的互動會比平時多，你的獨立性和合作需求需要平衡。',
      en: 'Today centers on peers — colleagues, friends, equals. Balancing your independence with cooperation is the live question.',
    },
    action: {
      zh: '主動約一位同輩交流近況，或把卡住的事拿去跟平級的人討論一次。',
      en: 'Reach out to one peer — compare notes on something you have been stuck on.',
    },
    caution: {
      zh: '慎做：單獨硬扛需要協作的事；也別在在意輸贏的場合逞強。',
      en: 'Avoid shouldering collaborative work alone, and skip contests where pride is at stake.',
    },
    observation: {
      zh: '今晚回想：今天哪一次互動讓你覺得「有人同行」？哪一次讓你想獨處？',
      en: 'Tonight, note one interaction that felt like real company — and one that made you want solitude.',
    },
  },
  '劫财': {
    tenGod: '劫财',
    theme: {
      zh: '今天的主題是「分配」——資源、時間、注意力的取捨會浮出水面，界限感比慷慨更重要。',
      en: 'Today is about allocation — money, time, attention. Boundaries matter more than generosity right now.',
    },
    action: {
      zh: '檢查一筆計畫外的支出或一個被打斷的時段，把它重新安排回你的掌控裡。',
      en: 'Review one unplanned expense or one interrupted block of time, and put it back under your control.',
    },
    caution: {
      zh: '慎做：衝動消費、替人墊付、在群聊裡被氣氛推著做決定。',
      en: 'Avoid impulse spending, covering for others, and letting group momentum decide for you.',
    },
    observation: {
      zh: '今晚回想：今天有沒有某個瞬間，你差點為別人的事買單（金錢或情緒）？你怎麼處理的？',
      en: 'Tonight, recall a moment you almost paid for someone else\'s agenda — with money or with energy. What did you do?',
    },
  },
  '食神': {
    tenGod: '食神',
    theme: {
      zh: '今天的主題是「表達與滋養」——適合輸出、分享、好好吃飯，創造性的東西會自然流出來。',
      en: 'Today favors expression and nourishment — making things, sharing them, and eating well all come easier.',
    },
    action: {
      zh: '把一個想法落到紙面或發出去；認真吃一頓飯，不邊吃邊看螢幕。',
      en: 'Ship one idea — write it down or send it out. And eat one meal properly, away from screens.',
    },
    caution: {
      zh: '慎做：為了討好而過度輸出；把靈感攒著不說等「更好的時機」。',
      en: 'Avoid over-producing to please others, and don\'t hoard ideas waiting for a perfect moment.',
    },
    observation: {
      zh: '今晚回想：今天說出的哪句話、寫的哪段東西，讓你自己都覺得「這就是我」？',
      en: 'Tonight, note something you said or wrote today that felt genuinely like you.',
    },
  },
  '伤官': {
    tenGod: '伤官',
    theme: {
      zh: '今天的主題是「鋒芒」——你看得比平時準，但也比平時更容易扎到人，分寸是今天的功課。',
      en: 'Today sharpens you — your perception is keener than usual, and so is your edge. Calibration is the day\'s work.',
    },
    action: {
      zh: '挑一個真正值得提的意見，用對方能聽進去的方式說清楚。',
      en: 'Pick the one critique that truly matters and deliver it in a way the other person can actually hear.',
    },
    caution: {
      zh: '慎做：公開場合的即興銳評、對上級或規則的情緒性頂撞。',
      en: 'Avoid off-the-cuff public criticism and emotional pushback against authority or rules.',
    },
    observation: {
      zh: '今晚回想：今天忍住沒說的那句話，現在想想是該說還是忍對了？',
      en: 'Tonight, revisit the remark you held back — was silence the right call?',
    },
  },
  '偏财': {
    tenGod: '偏财',
    theme: {
      zh: '今天的主題是「機會與流動」——意料之外的資訊、邀約或小財可能出現，判斷力比運氣重要。',
      en: 'Today brings movement — unexpected information, invitations, or small windfalls. Judgment matters more than luck.',
    },
    action: {
      zh: '對一個意外的邀約或資訊做出明確回應——接受或婉拒，別拖著。',
      en: 'Give one unexpected invitation or piece of information a clear yes or no — don\'t leave it hanging.',
    },
    caution: {
      zh: '慎做：任何「穩賺」的判斷、為面子花的錢、來路不明的人情。',
      en: 'Avoid anything framed as a sure gain, spending for appearances, and favors with unclear origins.',
    },
    observation: {
      zh: '今晚回想：今天出現的「機會」，經過一天沉澱後，你還覺得它是機會嗎？',
      en: 'Tonight, look again at today\'s "opportunity" — after a few hours, does it still look like one?',
    },
  },
  '正财': {
    tenGod: '正财',
    theme: {
      zh: '今天的主題是「務實與積累」——適合處理具體的帳目、計畫和承諾，慢功夫會有實效。',
      en: 'Today rewards the practical — accounts, plans, commitments. Slow, careful work pays off.',
    },
    action: {
      zh: '處理一件拖著的實務：對一次帳、更新一個預算、或把一個口頭承諾落成文字。',
      en: 'Close one pending practical item — reconcile an account, update a budget, or put a verbal promise in writing.',
    },
    caution: {
      zh: '慎做：對細節的不耐煩；因為「反正不多」而放過的小漏洞。',
      en: 'Avoid impatience with details, and don\'t wave through small leaks because "it\'s not much".',
    },
    observation: {
      zh: '今晚回想：今天處理掉的那件小事，讓你鬆了一口氣的程度超出預期了嗎？',
      en: 'Tonight, notice whether finishing that small task relieved you more than expected.',
    },
  },
  '七杀': {
    tenGod: '七杀',
    theme: {
      zh: '今天的主題是「壓力與推進」——外部要求會變多變急，把壓力變成結構，你就贏了這天。',
      en: 'Today applies pressure — demands arrive faster and louder. Turn pressure into structure and the day is yours.',
    },
    action: {
      zh: '把最急的那件事拆成三步，只做第一步，做完再看。',
      en: 'Break the most urgent item into three steps. Do only the first, then reassess.',
    },
    caution: {
      zh: '慎做：在壓力下簽字、許諾、回覆重要訊息；給自己留半小時緩衝。',
      en: 'Avoid signing, promising, or answering important messages under pressure — give yourself a 30-minute buffer.',
    },
    observation: {
      zh: '今晚回想：今天最大的壓力來自別人的要求，還是來自你自己的標準？',
      en: 'Tonight, ask whether today\'s biggest pressure came from others\' demands or your own standards.',
    },
  },
  '正官': {
    tenGod: '正官',
    theme: {
      zh: '今天的主題是「秩序與責任」——正式場合、流程和承諾會佔據注意力，按規矩走反而最快。',
      en: 'Today is about order and duty — formal settings, processes, commitments. Following the structure is the fastest way through.',
    },
    action: {
      zh: '把一件需要「名正言順」的事推進一步：報備、申請、正式確認。',
      en: 'Advance one thing that needs to be proper — file it, request it, confirm it officially.',
    },
    caution: {
      zh: '慎做：繞過流程的捷徑；在正式場合即興發揮。',
      en: 'Avoid shortcuts around process, and don\'t improvise in formal settings.',
    },
    observation: {
      zh: '今晚回想：今天按規矩完成的事，和繞路完成的事，哪個讓你更安心？',
      en: 'Tonight, compare what you did by the book versus around it — which sits better with you?',
    },
  },
  '偏印': {
    tenGod: '偏印',
    theme: {
      zh: '今天的主題是「沉潛與頓悟」——適合獨處、研究和不走尋常路的思考，答案會從側面來。',
      en: 'Today favors depth — solitude, research, sideways thinking. Answers will come from an angle, not head-on.',
    },
    action: {
      zh: '留一段不被打擾的時間，鑽一個你好奇但一直沒碰的問題。',
      en: 'Protect one uninterrupted block for a question you\'ve been curious about but never opened.',
    },
    caution: {
      zh: '慎做：想太多做太少；把偶然的頓悟直接當成結論去行動。',
      en: 'Avoid thinking more than you do, and don\'t act on a flash of insight as if it were a verdict.',
    },
    observation: {
      zh: '今晚回想：今天腦中反覆出現的那個念頭，是在提醒你什麼現實裡的事？',
      en: 'Tonight, ask what the thought that kept returning today is pointing to in real life.',
    },
  },
  '正印': {
    tenGod: '正印',
    theme: {
      zh: '今天的主題是「滋養與靠山」——學習、請教、被照顧和照顧人都順，適合為自己充電。',
      en: 'Today supports nourishment — learning, asking for guidance, being cared for and caring for others. Recharge.',
    },
    action: {
      zh: '向一位你信任的人請教一個真問題，或讀半小時有營養的東西。',
      en: 'Ask someone you trust one real question, or spend 30 minutes with something genuinely nourishing.',
    },
    caution: {
      zh: '慎做：把別人的意見當聖旨；用「學習」逃避一個該做的決定。',
      en: 'Avoid treating others\' opinions as gospel, and don\'t use "learning" to dodge a decision you owe.',
    },
    observation: {
      zh: '今晚回想：今天誰給了你支持？你有沒有收下，還是下意識推開了？',
      en: 'Tonight, notice who offered support today — did you take it in, or reflexively push it away?',
    },
  },
};

// ==================== 组合 ====================

export interface DailyGuidance {
  theme: string;
  action: string;
  caution: string;
  observation: string;
  source: 'curated-fragment';
  tenGod: string;
  favorability: 'favorable' | 'unfavorable' | 'neutral';
}

/**
 * 由流日十神取人工片段，按喜忌调整语气倾向。
 * 不顺时的表达是"保护性建议"而非恐吓——这是品牌声音的硬约束。
 */
export function getDailyGuidance(
  tenGod: string,
  favorability: 'favorable' | 'unfavorable' | 'neutral',
  locale?: string,
): DailyGuidance {
  const fragment = DAILY_FRAGMENTS[tenGod] || DAILY_FRAGMENTS['比肩'];
  const en = locale === 'en';
  const pick = (f: { zh: string; en: string }) => en ? f.en : f.zh;

  let theme = pick(fragment.theme);
  if (favorability === 'favorable') {
    theme += en
      ? ' This energy aligns well with your chart — a good day to lean in.'
      : ' 這股能量與你的命盤相合，適合順勢而為。';
  } else if (favorability === 'unfavorable') {
    theme += en
      ? ' This energy grates against your chart — go gently, protect your pace.'
      : ' 這股能量與你的命盤相逆，節奏放慢、先守後攻即可，不必緊張。';
  }

  return {
    theme,
    action: pick(fragment.action),
    caution: pick(fragment.caution),
    observation: pick(fragment.observation),
    source: 'curated-fragment',
    tenGod,
    favorability,
  };
}
