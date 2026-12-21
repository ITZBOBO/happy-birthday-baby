import { EXPERIENCE_CONTENT } from '@/config/content';
import type { DestinationId } from '@/config/content.types';

export type CompanionMood = 'idle' | 'happy' | 'curious' | 'whispering';

export interface CompanionProgressContext {
  currentDestination: DestinationId | 'universe';
  litStarsCount: number;
  unlockedPuzzles: string[];
  discoveredSecrets: string[];
  cakeWishMade: boolean;
  promiseCompleted: boolean;
}

export interface CompanionReply {
  reply: string;
  mood: CompanionMood;
  source: 'ai' | 'curated';
}

/**
 * Curated, strictly grounded fallback brain for "Bobo's Little Messenger".
 * Guarantees the companion is warm, playful, context-aware, and helpful even
 * with zero AI API keys configured—and NEVER invents personal memories.
 */
export function generateCuratedCompanionReply(
  userMessage: string,
  progress: CompanionProgressContext
): CompanionReply {
  const q = userMessage.toLowerCase().trim();
  const recipient = EXPERIENCE_CONTENT.recipient.shortName;

  // 1. Hints & secrets & locked items
  if (/(hint|clue|stuck|secret|hidden|lock|unlock|riddle|puzzle|find|missing)/i.test(q)) {
    // Check locked puzzle first if she's in the Dream Room or hasn't solved it
    const unsolvedPuzzle = Object.values(EXPERIENCE_CONTENT.unlockPuzzles).find(
      (p) => !progress.unlockedPuzzles.includes(p.id)
    );
    if (
      unsolvedPuzzle &&
      (progress.currentDestination === 'dream-room' || /(riddle|puzzle|envelope|letter|lock)/i.test(q))
    ) {
      return {
        reply: unsolvedPuzzle.companionHint,
        mood: 'whispering',
        source: 'curated',
      };
    }

    // Check starlight milestones
    if (progress.litStarsCount < 3) {
      return {
        reply: `Try lighting ${3 - progress.litStarsCount} more star${3 - progress.litStarsCount === 1 ? '' : 's'} in the Heart Observatory—something lovely on Memory Island will unlock! ✨`,
        mood: 'curious',
        source: 'curated',
      };
    }

    if (progress.litStarsCount < 5 && /(music|box|star|observatory|lock)/i.test(q)) {
      return {
        reply: `Light ${5 - progress.litStarsCount} more star${5 - progress.litStarsCount === 1 ? '' : 's'} in the Heart Observatory to wind the Silver Moon Lullaby in the Dream Room 🎶`,
        mood: 'curious',
        source: 'curated',
      };
    }

    // Check undiscovered secret matching current destination first, then any remaining secret
    const secrets = Object.values(EXPERIENCE_CONTENT.secretDiscoveries);
    const localSecret = secrets.find(
      (s) =>
        s.destination === progress.currentDestination &&
        !progress.discoveredSecrets.includes(s.id)
    );
    if (localSecret) {
      return {
        reply: localSecret.companionHint,
        mood: 'whispering',
        source: 'curated',
      };
    }

    const nextSecret = secrets.find((s) => !progress.discoveredSecrets.includes(s.id));
    if (nextSecret) {
      return {
        reply: nextSecret.companionHint,
        mood: 'whispering',
        source: 'curated',
      };
    }

    if (unsolvedPuzzle) {
      return {
        reply: `There's still a wax-sealed riddle waiting in the Dream Room! ${unsolvedPuzzle.companionHint}`,
        mood: 'whispering',
        source: 'curated',
      };
    }

    return {
      reply: `Whoa, ${recipient}, you have an eye for starlight—you've found all the hidden secrets! Have you walked the quiet pathway in Our Tomorrow yet? ✨`,
      mood: 'happy',
      source: 'curated',
    };
  }

  // 2. Destination-specific help ("what can I do here?", "explore", "next")
  if (
    /(what can i|what do i|what is here|what('s| is) this|do here|explore|how do i|how does|where next|next|guide|help|destination|island)/i.test(
      q
    )
  ) {
    const baseGreeting =
      EXPERIENCE_CONTENT.companion.destinationGreetings[progress.currentDestination];

    if (progress.currentDestination === 'universe') {
      if (!progress.cakeWishMade) {
        return {
          reply: `${baseGreeting} P.S. The Birthday Garden candles are still glowing for your wish 🕯️`,
          mood: 'happy',
          source: 'curated',
        };
      }
      if (!progress.promiseCompleted) {
        return {
          reply: `${baseGreeting} Whenever you're ready for the quietest part of tonight, tap Our Tomorrow.`,
          mood: 'curious',
          source: 'curated',
        };
      }
    }

    return {
      reply: baseGreeting,
      mood: 'happy',
      source: 'curated',
    };
  }

  // 3. About this world / birthday / creator
  if (/(who|bobo|made|world|universe|about|birthday|ayomi|story|messenger)/i.test(q)) {
    return {
      reply: `Someone put a lot of love into this little world, ${recipient} 🤭 I'm ${EXPERIENCE_CONTENT.companion.name}—here to point you toward memories, constellations, wishes, letters, and a promise waiting in Our Tomorrow.`,
      mood: 'happy',
      source: 'curated',
    };
  }

  // 4. Warm greetings / thank you
  if (/^(hi|hey|hello|heyy|thank|thanks|aww|cute|love)/i.test(q)) {
    return {
      reply: `Hehe, hi ${recipient}! You're just getting started 🤭 Tap around freely, or ask me for a hint anytime you feel curious.`,
      mood: 'happy',
      source: 'curated',
    };
  }

  // 5. Never invent personal memories or facts we were not given
  const fallbackList = EXPERIENCE_CONTENT.companion.unknownFactReplies;
  const pickIndex =
    Math.abs(q.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)) % fallbackList.length;

  return {
    reply: fallbackList[pickIndex],
    mood: 'curious',
    source: 'curated',
  };
}
