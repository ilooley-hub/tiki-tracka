// All the cheeky British football copy in one place

export const DIFFICULTY_FLAVOUR: Record<string, string> = {
  "sunday-league": "Multiple choice. No shame, plenty of options.",
  "champions-league": "Free text. No lifelines. No excuses.",
  "el-clasico": "One shot. No artist. No mercy.",
};

export const CORRECT_RESPONSES = [
  "Get in! You absolute baller. Reckon you could name the reserve keeper too?",
  "Clean sheet, that. Didn't even break a sweat.",
  "That's the kind of knowledge that wins pub quizzes and loses relationships.",
  "Scenes! You've proper smashed that one.",
  "Right on the money. You should be on Soccer Saturday.",
  "Textbook finish. Clinical.",
  "Lovely stuff. The gaffer would be proud.",
];

export const WRONG_RESPONSES = [
  "Sacked in the morning. You're sacked in the morning.",
  "Absolute howler, that. Pickford-esque.",
  "Not even close, mate. Did you even play FIFA?",
  "That's a red card from me. Off you pop.",
  "Wide of the mark, son. Like Spurs in a final.",
  "Bit embarrassing that, if we're being honest.",
  "VAR wouldn't have saved you there, pal.",
];

export const NEAR_MISS_RESPONSES = [
  "Close! Just a whisker off. Like hitting the crossbar in extra time.",
  "Nearly, son! You could smell the goal, but the keeper got a fingertip.",
  "So close! Like Gerrard's slip — agonisingly near.",
  "Almost! That's a consolation goal, that.",
  "Off by a hair. The post is cruel sometimes, innit?",
];

export const EL_CLASICO_FAIL_RESPONSES = [
  "One shot. One chance. Absolute shambles. Gary Neville is disappointed.",
  "That's your lot. Sent off without touching the ball.",
  "Sacked before half-time. Don't bother clearing your desk.",
  "The Ballon'd'Tune committee have seen enough.",
];

export const TIMEOUT_RESPONSES = [
  "Time's up! That's the final whistle and you've bottled it.",
  "Full-time. Nothing to show for it. Very Everton.",
  "The ref's blown. You just stood there like a turnstile.",
];

export function getRandomCopy(arr: string[]): string {
  return arr[Math.floor(Math.random() * arr.length)];
}

export const LEADERBOARD_EMPTY = "The Ballon'd'Tune awaits its first legend. Don't be shy, son.";

export const SHARE_PROMPT = "Tell your mates. Or don't. But they'll find out eventually.";

export const DAILY_INTRO = "Right then. Today's tunes. Don't pretend you don't know these.";

export const COMEBACK_TOMORROW = "Come back tomorrow, you muppet. One set a day. Like vitamins.";

export const LOADING_MESSAGES = [
  "WARMING UP...",
  "CHECKING THE TEAM SHEET...",
  "TUNING THE STADIUM PA...",
  "CONSULTING VAR...",
];

export const FIFA_TRIVIA: Record<number, string> = {
  1998: "FIFA 98 was the first with a licensed soundtrack — just 7 tracks of pure 90s.",
  1999: "FIFA 99 featured indoor football mode. Remember 5-a-side?",
  2000: "FIFA 2000 introduced the first custom soundtrack with Fatboy Slim.",
  2001: "FIFA 2001 went full nu-metal with Moby and Gorillaz.",
  2002: "FIFA 2002 launched alongside the Korea/Japan World Cup hype.",
  2003: "FIFA 2003 introduced club-specific chants for the first time.",
  2004: "FIFA 2004 had one of the most iconic soundtracks — Kings of Leon, Goldfrapp.",
  2005: "FIFA 06's soundtrack introduced millions to Bloc Party and Kasabian.",
  2006: "FIFA 07 featured 40+ tracks — the biggest soundtrack to that point.",
  2007: "FIFA 08 went global with Mika, The Hoosiers, and Santi White.",
  2008: "FIFA 09 had 41 tracks — the largest FIFA soundtrack at the time.",
  2009: "FIFA 10's menu featured Peter Bjorn and John — iconic whistling.",
  2010: "FIFA 11 introduced 'Be a Goalkeeper' career mode. Bold choice.",
  2011: "FIFA 12 changed everything with the new Impact Engine.",
  2012: "FIFA 13 broke records — 4.5 million copies sold in five days.",
  2013: "FIFA 14 was the first to launch on next-gen consoles (PS4/Xbox One).",
  2014: "FIFA 15 introduced emotional celebrations and dynamic crowds.",
  2015: "FIFA 16 was the first to include women's national teams.",
  2016: "FIFA 17 launched The Journey — Alex Hunter's story mode.",
  2017: "FIFA 18 featured Ronaldo on the cover doing his trademark celebration.",
  2018: "FIFA 19 introduced the Champions League licence for the first time.",
  2019: "FIFA 20 launched Volta Football — street football came back.",
  2020: "FIFA 21 was the last FIFA before EA rebranded to EA Sports FC.",
};
