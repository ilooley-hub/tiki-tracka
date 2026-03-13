// All the cheeky British football copy in one place

export const DIFFICULTY_FLAVOUR: Record<string, string> = {
  "sunday-league": "For those who played FIFA before they could drive. No shame, plenty of options.",
  "championship": "You know your stuff. You just don't want to prove it. Fair enough.",
  "champions-league": "Right, let's see what you're made of. No lifelines. No excuses.",
  "el-clasico": "One attempt. No artist shown. No mercy shown. Gary Neville is watching.",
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

export const DAILY_INTRO = "Right then. Today's tune. Don't pretend you don't know this one.";

export const COMEBACK_TOMORROW = "Come back tomorrow, you muppet. One a day. Like vitamins.";

export const LOADING_MESSAGES = [
  "WARMING UP...",
  "CHECKING THE TEAM SHEET...",
  "TUNING THE STADIUM PA...",
  "CONSULTING VAR...",
];
