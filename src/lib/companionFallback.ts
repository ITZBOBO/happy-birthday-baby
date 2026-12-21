import { EXPERIENCE_CONTENT } from '@/config/content';
import type { WebsiteAct } from '@/config/content.types';

export type CompanionMood = 'idle' | 'happy' | 'curious' | 'whispering';

export interface CompanionProgressContext {
  currentAct: WebsiteAct;
  promiseCompleted: boolean;
}

export interface CompanionSuggestedAction {
  label: string;
  targetAct: WebsiteAct;
}

export interface CompanionReply {
  reply: string;
  mood: CompanionMood;
  source: 'ai' | 'curated';
  suggestedAction?: CompanionSuggestedAction;
}

export const ACT_LABELS: Record<WebsiteAct, string> = {
  'particle-intro': '3-2-1 Countdown',
  celebration: 'Starry Celebration',
  'photo-book': '3D Photo Album',
  playlist: 'Your Soundtrack',
  'open-when': 'Open When… Letters',
  'heart-finale': '3D Photo Heart',
  'video-one': 'Surprise Video 1',
  'transition-bridge': 'Video Bridge',
  'video-two': 'Birthday Video',
};

/**
 * Curated, strictly grounded brain for "Bobo's Little Messenger",
 * tailored specifically to the live "A World Made For You" birthday website.
 * Works with zero AI API keys configured and NEVER invents personal memories.
 */
export function generateCuratedCompanionReply(
  userMessage: string,
  progress: CompanionProgressContext
): CompanionReply {
  const q = userMessage.toLowerCase().trim();
  const recipient = EXPERIENCE_CONTENT.recipient.shortName;
  const sender = EXPERIENCE_CONTENT.sender.displayName;
  const spreadCount = EXPERIENCE_CONTENT.bookSpreads.length;

  // 1. What can I do on this page / Current stage / Next / Guide
  if (
    /(what can i|what do i|what('s| is) on this page|this page|right here|do here|where next|what next|how do i use this|guide|stuck)/i.test(
      q
    )
  ) {
    const baseGreeting = EXPERIENCE_CONTENT.companion.stageGreetings[progress.currentAct];

    if (progress.currentAct === 'celebration') {
      return {
        reply: baseGreeting,
        mood: 'happy',
        source: 'curated',
        suggestedAction: { label: 'Open 3D Photo Album', targetAct: 'photo-book' },
      };
    }

    if (progress.currentAct === 'photo-book') {
      return {
        reply: `${baseGreeting} Closing the final spread reveals Your Soundtrack and then your 3D Photo Heart Finale!`,
        mood: 'happy',
        source: 'curated',
        suggestedAction: { label: 'Open Your Soundtrack', targetAct: 'playlist' },
      };
    }

    if (progress.currentAct === 'playlist') {
      return {
        reply: baseGreeting,
        mood: 'happy',
        source: 'curated',
        suggestedAction: { label: 'Reveal 3D Photo Heart', targetAct: 'heart-finale' },
      };
    }

    if (progress.currentAct === 'open-when') {
      return {
        reply: baseGreeting,
        mood: 'whispering',
        source: 'curated',
        suggestedAction: { label: 'Back to 3D Photo Heart', targetAct: 'heart-finale' },
      };
    }

    if (progress.currentAct === 'heart-finale' && !progress.promiseCompleted) {
      return {
        reply: `${baseGreeting} P.S. You haven't sealed the Final Promise in the stars yet ✨`,
        mood: 'whispering',
        source: 'curated',
      };
    }

    return {
      reply: baseGreeting,
      mood: 'happy',
      source: 'curated',
    };
  }

  // 2. 3-2-1 Countdown / Matrix Rain / Replay
  if (
    /\b(countdown|3-2-1|321|3,\s*2,\s*1|matrix|rain|particle|particles|replay|start over|beginning|restart)\b/i.test(
      q
    )
  ) {
    return {
      reply: `The opening opens with midnight lavender-and-pink Matrix rain and starlight particles synced to a real "3, 2, 1!" countdown that spells "HAPPY BIRTHDAY TO ${EXPERIENCE_CONTENT.recipient.fullName.toUpperCase()} ♥". You can replay it with sound anytime! ✨`,
      mood: 'happy',
      source: 'curated',
      suggestedAction: {
        label: 'Replay 3-2-1 countdown',
        targetAct: 'particle-intro',
      },
    };
  }

  // 3. Both Playlist & Final Promise together (e.g., quick prompt)
  const asksPlaylist =
    /\b(playlist|top songs|top 5|revival|anendlessocean|prayer no dey kill|reckless lover|paul tomisin|rahama|kaestrings|judah|dunsin|vinyl|soundtrack|songs)\b/i.test(
      q
    );
  const asksPromise = /\b(promise|letter|ending|finale|tomorrow|future|seal)\b/i.test(q);

  if (asksPlaylist && asksPromise) {
    return {
      reply: `Your Soundtrack plays all five of your Top Songs (#1 REVIVAL through Judah Live), and right below your 3D Photo Heart you'll find "Read my promise"—a sincere letter from ${sender} about choosing and supporting you, with voice narration and a glowing starlight chime 💌`,
      mood: 'whispering',
      source: 'curated',
      suggestedAction:
        progress.currentAct !== 'heart-finale'
          ? { label: 'Go to 3D Photo Heart', targetAct: 'heart-finale' }
          : { label: 'Open Your Soundtrack', targetAct: 'playlist' },
    };
  }

  // 4. 3D Flipping Photo Album / Book / Spreads / Typewriter Notes
  if (
    /\b(album|book|flip|flipping|turn page|next page|pages|spread|spreads|cover|typewriter)\b/i.test(
      q
    )
  ) {
    return {
      reply: `Your 3D Photo Album has ${spreadCount} flipping spreads showcasing 13 portraits of you, ${recipient} 📖 Each spread types out a love note above the book, and you can tap pages (or "Turn page" / "Back") to flip—plus tap "Listen" to hear notes read aloud!`,
      mood: 'happy',
      source: 'curated',
      suggestedAction:
        progress.currentAct !== 'photo-book'
          ? { label: 'Open 3D Photo Album', targetAct: 'photo-book' }
          : undefined,
    };
  }

  // 5. Your Soundtrack / Top 5 Songs
  if (asksPlaylist) {
    return {
      reply: `Your Soundtrack features all five of your YouTube Music Top Songs: #1 REVIVAL (Anendlessocean), #2 Prayer No Dey Kill, #3 Reckless Lover, #4 Rahama (Live), and #5 Judah (Live) 🎶 Tap any song to play it right here or open it in YouTube Music!`,
      mood: 'happy',
      source: 'curated',
      suggestedAction:
        progress.currentAct !== 'playlist'
          ? { label: 'Open Your Soundtrack', targetAct: 'playlist' }
          : undefined,
    };
  }

  // 6. Open When... Wax-Sealed Envelopes
  if (/\b(open when|envelope|envelopes|wax|seal|miss me|heavy day|can't sleep|cant sleep|letters)\b/i.test(q)) {
    return {
      reply: `${sender} left five wax-sealed "Open When…" letters for you to keep and return to anytime: when you need a smile, when a day feels heavy, when you miss him, when you're praying for your next chapter, and when you can't sleep at midnight 💌`,
      mood: 'whispering',
      source: 'curated',
      suggestedAction:
        progress.currentAct !== 'open-when'
          ? { label: 'Open your letters', targetAct: 'open-when' }
          : undefined,
    };
  }

  // 7. Final Promise Letter specifically
  if (asksPromise) {
    const sealedLine = progress.promiseCompleted
      ? `You already sealed it in the stars, ${recipient} ✨ You can still open "Read my promise" anytime to revisit ${sender}'s words or listen again.`
      : `Tap "Read my promise" below the 3D Photo Heart to open ${sender}'s sincere Final Promise letter ("To Keep Choosing You, Every Season")—you can read it, listen along, and tap "Hold this promise in the stars" for a glowing chime 💌`;

    return {
      reply: sealedLine,
      mood: 'whispering',
      source: 'curated',
      suggestedAction:
        progress.currentAct !== 'heart-finale'
          ? { label: 'Go to 3D Photo Heart', targetAct: 'heart-finale' }
          : undefined,
    };
  }

  // 6. 3D Photo Heart Mosaic / Photos / Tiles / Zoom
  if (
    /\b(heart|mosaic|photo|photos|picture|pictures|pic|pics|portrait|portraits|tile|tiles|zoom|lightbox|3d)\b/i.test(
      q
    )
  ) {
    return {
      reply: `All 13 of your portraits come together into a floating 21-tile 3D Photo Heart! 💖 Move across the heart to tilt it gently in 3D, and tap any photo tile to open it full-screen with its caption and narration controls.`,
      mood: 'happy',
      source: 'curated',
      suggestedAction:
        progress.currentAct !== 'heart-finale'
          ? { label: 'Open 3D Photo Heart', targetAct: 'heart-finale' }
          : undefined,
    };
  }

  // 7. Music, Audio, Sound, Voice Narration
  if (
    /\b(sound|music|song|audio|voice|listen|narration|narrate|mute|unmute|volume|speaker|quiet)\b/i.test(
      q
    )
  ) {
    return {
      reply: `Tap the glowing music button in the top-right corner anytime to toggle the birthday soundtrack—it automatically softens during Your Soundtrack playback and narration 🎧 Inside the photo album, heart photo viewer, and Final Promise letter, you can choose Read, AI Voice, or ${sender}'s recorded voice!`,
      mood: 'happy',
      source: 'curated',
    };
  }

  // 8. Starry Celebration / Ukulele Kitten / Candles
  if (/\b(cat|kitty|kitten|ukulele|candle|candles|celebration|serenade|cake)\b/i.test(q)) {
    return {
      reply: `Right after the 3-2-1 countdown, you land on the Starry Celebration stage—with glowing candlelit "HAPPY BIRTHDAY" letters, drifting hearts, and a tiny ukulele kitten serenading you under the midnight sky! 🎶✨`,
      mood: 'happy',
      source: 'curated',
      suggestedAction:
        progress.currentAct !== 'celebration'
          ? { label: 'Visit Starry Celebration', targetAct: 'celebration' }
          : undefined,
    };
  }

  // 9. General help fallback (routes to current stage greeting)
  if (/\b(help|how does it work|how does this work)\b/i.test(q)) {
    return {
      reply: EXPERIENCE_CONTENT.companion.stageGreetings[progress.currentAct],
      mood: 'happy',
      source: 'curated',
    };
  }

  // 10. Hints / Fun interactive touches / Secrets / Surprises
  if (/\b(hint|hints|clue|secret|secrets|hidden|surprise|surprises|easter egg|tip|tips)\b/i.test(q)) {
    if (progress.currentAct === 'photo-book') {
      return {
        reply: `Little tip for the album: tap the "Listen" button in the bottom-right corner of any open spread to hear the note read aloud, and flip all the way past spread ${spreadCount} to unlock the glowing 3D Photo Heart! ✨`,
        mood: 'whispering',
        source: 'curated',
      };
    }
    return {
      reply: `Here are the sweetest touches tucked into this website: tilt the 3D Photo Heart by moving across it, tap any individual portrait tile to inspect it up close, spin your Top 5 songs in Your Soundtrack, and tap "Hold this promise in the stars" inside the Final Promise letter for a celesta chime 🤭✨`,
      mood: 'whispering',
      source: 'curated',
      suggestedAction:
        progress.currentAct !== 'heart-finale'
          ? { label: 'Explore 3D Photo Heart', targetAct: 'heart-finale' }
          : undefined,
    };
  }

  // 11. Website overview / What is this website / Who built it / Bobo / Ayomi
  if (
    /(what('s| is) (on |in )?(this|the) (web)?site|about (this|the) (web)?site|about this|tell me about|who made|who built|who created|how was this|tour|overview|everything|world made for you|bobo|ayomi|kemisola|birthday site|birthday website|messenger)/i.test(
      q
    )
  ) {
    return {
      reply: `This is "${EXPERIENCE_CONTENT.projectTitle}"—a midnight-blue birthday website ${sender} made just for ${EXPERIENCE_CONTENT.recipient.fullName} ✨ It flows through five chapters: your beat-synced 3-2-1 countdown, a starry ukulele celebration, a ${spreadCount}-spread 3D flipping photo album (13 portraits!), Your Soundtrack (your Top 5 songs), and a 3D Photo Heart Finale with a heartfelt Final Promise letter 💌`,
      mood: 'happy',
      source: 'curated',
    };
  }

  // 12. Warm greetings / thanks / compliments
  if (
    /\b(hi|hey|heyy|hello|yo|good morning|good evening|thank|thanks|aww+|cute|sweet|love it|amazing|beautiful|happy birthday)\b/i.test(
      q
    )
  ) {
    return {
      reply: `Hehe, hi ${recipient}! Happy Birthday ✨ Ask me anything about this website—your photo album, your soundtrack, the 3D heart, the countdown, or ${sender}'s promise!`,
      mood: 'happy',
      source: 'curated',
    };
  }

  // 13. Never invent personal memories or facts we were not given
  const fallbackList = EXPERIENCE_CONTENT.companion.unknownFactReplies;
  const pickIndex =
    Math.abs(q.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)) % fallbackList.length;

  return {
    reply: fallbackList[pickIndex],
    mood: 'curious',
    source: 'curated',
  };
}
