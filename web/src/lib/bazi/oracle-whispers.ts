/**
 * Daimon Editorial Oracle Whispers & "Uncut Mirror" (真話手術刀) Engine
 *
 * Elevates copy taste from generic "fortune-telling bullet points" to museum-grade
 * editorial aphorisms (Co-Star sharpness × CHANI literary warmth × The Pattern psychological X-ray).
 */

import { BaziResult } from './calculator';

export type VoiceToneMode = 'sanctuary' | 'uncut';

export interface EditorialOracle {
  whisperEn: string;
  whisperZh: string;
  uncutCalloutEn: string;
  uncutCalloutZh: string;
  doListEn: string[];
  doListZh: string[];
  dontListEn: string[];
  dontListZh: string[];
}

const DAY_MASTER_SHADOW_LOOP: Record<string, { en: string; zh: string }> = {
  '甲': {
    en: 'You call it "taking responsibility," when half the time you just refuse to let anyone see you need support — until resentment turns your spine into armor.',
    zh: '你總把那叫做「扛責任」，其實有一半時候只是死要面子不肯示弱——直到委屈把你的脊樑熬成了冷硬的盔甲。',
  },
  '乙': {
    en: 'You say "it’s fine" three times to keep the peace, then quietly write the person off forever in your head without ever giving them the real boundary.',
    zh: '你為了體面連說三次「沒關係」，轉頭卻在心裡悄悄給對方判了死刑，從未真正把底線擺上桌面。',
  },
  '丙': {
    en: 'You light up every room to outrun the quiet terror that if you stop performing warmth, nobody will check on the fire.',
    zh: '你習慣性照亮全場，有時只是為了逃避一旦安靜下來、沒人真正關心你累不累的落差感。',
  },
  '丁': {
    en: 'You run ten silent simulations of how someone might disappoint you before they even finish their sentence — calling anxiety "intuition."',
    zh: '別人一句話還沒說完，你已經在腦海裡推演完十種被辜負的結局——別把過度防禦全當成直覺。',
  },
  '戊': {
    en: 'You confuse endurance with strategy — holding onto outgrown structures six months too long just to prove you don’t quit.',
    zh: '你最容易把「死扛」當成「定力」，明明早就該止損換道的局面，非要多撐半年證明自己不認輸。',
  },
  '己': {
    en: 'You make yourself indispensable to everyone else’s chaos so you have a respectable excuse to postpone your own scariest ambition.',
    zh: '你忙著替所有人的爛攤子兜底，有時只是為了給「推遲自己真正有野心的那件事」找一個體面的藉口。',
  },
  '庚': {
    en: 'You cut ties first and call it "efficiency," because severing a bond hurts your pride less than admitting it mattered.',
    zh: '你總喜歡搶先一步揮刀斷捨離並稱之為「果斷」，因為承認自己真的在乎，比止損更讓你覺得危險。',
  },
  '辛': {
    en: 'You use impossible aesthetic and intellectual standards as a velvet rope — rejecting opportunities first so nothing can ever reject you.',
    zh: '你用近乎潔癖的挑剔築起天鵝絨圍欄——搶先嫌棄世界不夠好，這樣就沒有任何事能真正拒絕你。',
  },
  '壬': {
    en: 'You keep four escape hatches open in every career and relationship, forgetting that depth requires closing at least three doors.',
    zh: '你在每段事業與關係裡都留著四條退路，卻忘了真正的複利只發生在你敢於關掉另外三扇門之後。',
  },
  '癸': {
    en: 'You see right through everyone’s hidden motives, then retreat into cold mist instead of asking plainly for what you want.',
    zh: '你一眼看穿所有人的底牌，卻習慣退回霧裡冷眼旁觀，唯獨不肯直白說出「我想要什麼」。',
  },
};

const TEN_GOD_EDITORIAL: Record<string, {
  whisperEn: string;
  whisperZh: string;
  doEn: [string, string, string];
  doZh: [string, string, string];
  dontEn: [string, string, string];
  dontZh: [string, string, string];
}> = {
  '比肩': {
    whisperEn: 'Stop diluting your conviction in group consensus. Today belongs to the person willing to sign their own name.',
    whisperZh: '別再拿群體共識稀釋你的判斷；今天的主場屬於敢獨自簽下自己名字的人。',
    doEn: ['Put your non-negotiable terms in writing', 'Protect a two-hour uninterrupted block', 'Meet peers as equals, not rescuers'],
    doZh: ['把核心底線白紙黑字落定', '鎖死兩小時不被打擾的獨處推進期', '以平視姿態談合作，不討好不俯就'],
    dontEn: ['Split ownership vaguely to avoid awkwardness', 'Ask three people to validate a decision you already made', 'Compete on someone else’s scoreboard'],
    dontZh: ['為了怕尷尬而模糊利益分工', '明明心裡已有答案還找三個人求認同', '在別人的評價體系裡內卷較勁'],
  },
  '劫财': {
    whisperEn: 'Urgency around you is mostly noise. Hold your wallet, your calendar, and your best card close to the chest.',
    whisperZh: '周遭的喧囂與催促九成是雜訊；捂緊你的現金流、時間表與最後一張底牌。',
    doEn: ['Sleep 24 hours on any financial commitment', 'Channel competitive friction into shipping speed', 'Audit who drains energy without reciprocating'],
    doZh: ['任何大額支出或承諾先冷卻 24 小時', '把被冒犯的勝負欲直接轉化為交付速度', '清理只消耗你卻從不兜底的社交關係'],
    dontEn: ['Co-sign someone else’s urgency', 'Overshare an unfinished move before it locks', 'Confuse FOMO with intuition'],
    dontZh: ['替別人的火燒眉毛買單擔保', '事未成局前到處提前洩露底牌', '把錯失恐懼（FOMO）當成風口直覺'],
  },
  '食神': {
    whisperEn: 'Precision arrives through ease today, not white-knuckled force. Make one thing unmistakably refined.',
    whisperZh: '真正的高手今天不靠咬牙硬撐；鬆弛下來，把一件事打磨到無可挑剔。',
    doEn: ['Ship craft that carries your unmistakable taste', 'Savor a slow meal with zero screens', 'Let silence do half the persuading'],
    doZh: ['交出一件帶有你鮮明審美印記的作品', '放下螢幕，安靜吃一頓有質感的飯', '談判時留三分留白，讓實力替你說話'],
    dontEn: ['Over-schedule every breathing gap', 'Apologize for needing unhurried rhythm', 'Trade long-term taste for cheap applause'],
    dontZh: ['把日程塞滿到沒有一絲呼吸縫隙', '為自己的從容節奏感到內疚', '為了廉價掌聲犧牲作品純度'],
  },
  '伤官': {
    whisperEn: 'Your eye sees every flaw in the room right now. Use the scalpel to build a better architecture, not to win a petty argument.',
    whisperZh: '你今天一眼就能看穿房間裡所有的蠢話與漏洞；把手術刀用來重構新局，別浪費在口舌輸贏上。',
    doEn: ['Challenge the outdated process with a working prototype', 'Draft the boldest version first, edit tone second', 'Leave rooms that reward mediocrity'],
    doZh: ['直接拿新方案推翻陳舊流程，而非空口抱怨', '先寫出最鋒利的初稿，發送前再收三分火氣', '果斷抽離獎勵平庸的消耗局'],
    dontEn: ['Send the 11 PM scorching reply unedited', 'Burn a bridge just to feel temporary clarity', 'Mistake cynicism for depth'],
    dontZh: ['深夜十一點不經冷卻直接發出帶刺回覆', '為了圖一時痛快把退路燒光', '把憤世嫉俗誤當成深刻洞察'],
  },
  '偏财': {
    whisperEn: 'Asymmetric doors open sideways today — through weak ties, unexpected conversations, and peripheral vision.',
    whisperZh: '今天的非對稱機會從側門進來——留意弱關係、跨界閒聊與視線邊緣的異動。',
    doEn: ['Follow up on the oblique introduction', 'Price your upside by value created, not hours spent', 'Take profit when the thesis plays out'],
    doZh: ['主動接住那個跨界或弱關係拋來的話頭', '按「創造的槓桿價值」而非工時給自己定價', '達到預期收益果斷落袋，不貪最後一截魚尾'],
    dontEn: ['Chase a crowded trade after the headline breaks', 'Leave contract downside uncapped', 'Ignore small operational leaks'],
    dontZh: ['全網都在熱議時才追高進場', '只看收益上限卻忘了鎖死下行風險', '在順風時忽視合同細節漏洞'],
  },
  '正财': {
    whisperEn: 'Skip the theatrical leap. Quiet, compounding stewardship beats ten flashy experiments right now.',
    whisperZh: '收起戲劇化的豪賭念頭；今天最性感的力量，是把確定性的複利一寸寸夯實。',
    doEn: ['Reconcile the numbers nobody wants to look at', 'Close one open loop completely before starting another', 'Honor tangible reciprocity in love and work'],
    doZh: ['親手核對一遍那份沒人愛看的真實帳目', '徹底焊死一個未閉環事項再開新坑', '只看重真金白銀與實際行動的雙向奔赴'],
    dontEn: ['Pay premium prices for vague promises', 'Let clutter accumulate on your primary desk', 'Postpone a boring but decisive check'],
    dontZh: ['為畫大餅的空頭承諾付出真成本', '放任主工作台與待辦清單失序堆積', '拖延枯燥但決定生死的底線複核'],
  },
  '七杀': {
    whisperEn: 'Pressure is not a sign you are on the wrong path; it is the exact forge turning raw talent into command.',
    whisperZh: '高壓不是走錯路的信號，而是把你的天賦直接鍛造成統帥權柄的淬火爐。',
    doEn: ['Tackle the single most intimidating bottleneck before noon', 'Draw a hard perimeter around physical recovery', 'Speak in short, declarative sentences'],
    doZh: ['中午前直接啃下今天最棘手的那塊硬骨頭', '像保護核心資產一樣死守今晚睡眠邊界', '用簡短篤定的陳述句拍板，不繞圈子'],
    dontEn: ['Absorb emergencies that belong to poor planners', 'Push past physical exhaustion out of ego', 'Blink first in a boundary test'],
    dontZh: ['替別人混亂的規劃充當免費救火隊', '為了逞強透支身體臨界點', '在底線博弈時率先心虛退讓'],
  },
  '正官': {
    whisperEn: 'Reputation compounds in how cleanly you handle structure. Elevate your posture and let standards filter the room.',
    whisperZh: '體面與信譽是最高級的護城河；立住規矩，讓標準自動替你篩掉不對等的人與事。',
    doEn: ['Document agreements cleanly while goodwill is high', 'Dress and speak for the mandate you are stepping into', 'Keep promises small and execution exact'],
    doZh: ['趁雙方氣氛融洽時把權責條款清晰留痕', '按你下一個台階的身份來要求今日言行', '少許諾、慢開口，一旦答應必精準兌現'],
    dontEn: ['Cut regulatory or ethical corners for speed', 'Explain yourself to people committed to misunderstanding', 'Confuse rigidity with authority'],
    dontZh: ['為了搶一點進度去碰灰色擦邊捷徑', '向存心曲解你的人反覆自證清白', '把僵化教條當成真正的權威'],
  },
  '偏印': {
    whisperEn: 'Your peripheral radar is Picking up signals nobody else hears yet. Step out of the chatter so the pattern can crystallize.',
    whisperZh: '你的側翼雷達正捕捉到別人還沒察覺的暗湧；主動退離嘈雜飯局，讓洞見在安靜中結晶。',
    doEn: ['Follow the strange research thread for 45 minutes', 'Trust your first visceral read on a room', 'Protect solitude without owing an excuse'],
    doZh: ['順著那個非主流靈感深挖 45 分鐘', '相信你推門進場第一秒的生理直覺', '理直氣壯地獨處充電，無需編造理由'],
    dontEn: ['Spiral into 2 AM over-interpretation of a dry text', 'Force small talk when your battery is at 15%', 'Isolate so deeply you miss an ally’s hand'],
    dontZh: ['凌晨兩點對著別人一句簡短訊息過度解讀', '電量只剩 15% 時還強撐假笑應酬', '把短暫閉關變成徹底封閉自我'],
  },
  '正印': {
    whisperEn: 'You do not have to manufacture momentum from scratch today. Lean into deep systems, mentors, and earned sanctuary.',
    whisperZh: '今天不必凡事赤手空拳硬推；退後一步，借前人之智、借系統之勢、給心神回血。',
    doEn: ['Ask the seasoned mentor one precise question', 'Invest two hours in foundational architecture or reading', 'Restore your nervous system before the next sprint'],
    doZh: ['向真正走過這條路的前輩請教一個真問題', '撥出兩小時深讀或打磨底層方法論', '在下一輪衝刺前先把神經系統養回滿格'],
    dontEn: ['Mistake temporary stillness for falling behind', 'Mother adults who refuse to carry their own weight', 'Drown deep thought in shallow scrolling'],
    dontZh: ['把必要的蓄力留白誤當成落後焦慮', '對拒絕長大的成年人過度聖母心氾濫', '用碎片化刷屏淹沒真正深度的思考'],
  },
};

export function generateEditorialWhisper(
  bazi: BaziResult,
  dailyTenGod = '比肩',
): EditorialOracle {
  const dm = bazi.dayMaster.stem;
  const shadow = DAY_MASTER_SHADOW_LOOP[dm] || DAY_MASTER_SHADOW_LOOP['甲'];
  const ed = TEN_GOD_EDITORIAL[dailyTenGod] || TEN_GOD_EDITORIAL['比肩'];

  return {
    whisperEn: ed.whisperEn,
    whisperZh: ed.whisperZh,
    uncutCalloutEn: shadow.en,
    uncutCalloutZh: shadow.zh,
    doListEn: [...ed.doEn],
    doListZh: [...ed.doZh],
    dontListEn: [...ed.dontEn],
    dontListZh: [...ed.dontZh],
  };
}
