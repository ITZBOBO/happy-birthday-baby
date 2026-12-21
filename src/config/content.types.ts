/**
 * Content Configuration Types for "A World Made For You"
 *
 * Every user-facing text, media path, puzzle, star message, letter,
 * and companion fact is strictly typed here so editing `content.ts`
 * stays safe, predictable, and easy to maintain.
 */

export type DestinationId =
  | 'memory-island'
  | 'heart-observatory'
  | 'birthday-garden'
  | 'dream-room'
  | 'our-tomorrow';

export type WebsiteAct =
  | 'particle-intro'
  | 'celebration'
  | 'photo-book'
  | 'playlist'
  | 'open-when'
  | 'heart-finale'
  | 'video-one'
  | 'transition-bridge'
  | 'video-two';

export type DiscoveryTier = 'open' | 'locked' | 'secret';

export type UnlockCondition =
  | { type: 'puzzle'; puzzleId: string }
  | { type: 'stars-lit'; requiredCount: number; prompt: string }
  | { type: 'secret-trigger'; secretId: string };

export interface MediaAssetConfig {
  /** Path relative to /public, e.g. "/media/videos/intro-surprise.mp4" */
  src: string;
  /** Optional poster/preview image relative to /public */
  posterSrc?: string;
  /** Marks whether this asset is still waiting for the real file */
  isPlaceholder?: boolean;
}

export interface VideoStageConfig {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  media: MediaAssetConfig;
  /** Poetic note shown if the real video file has not been placed yet */
  placeholderNote: string;
  /** Optional bridge message displayed smoothly after this video finishes */
  afterTransitionMessage?: string;
}

export interface MemoryItem {
  id: string;
  title: string;
  dateLabel: string;
  locationLabel?: string;
  caption: string;
  /** Optional extended note read aloud or expanded in the modal */
  narrationText?: string;
  imageSrc: string;
  /** Optional recorded voice narration file in /public/media/audio/memories/ */
  recordedAudioSrc?: string;
  tier: DiscoveryTier;
  unlockCondition?: UnlockCondition;
  /** Subtle accent tint for placeholder frame art */
  atmosphereHue?: 'sapphire' | 'lavender' | 'silver' | 'rose';
  isPlaceholder?: boolean;
}

export type ObservatoryStarCategory = 'reason' | 'compliment' | 'memory' | 'promise';

export interface ObservatoryStar {
  id: string;
  label: string;
  category: ObservatoryStarCategory;
  message: string;
  /** Optional recorded voice clip */
  recordedAudioSrc?: string;
  /** Normalized coordinates (0–100) within the observatory constellation canvas */
  x: number;
  y: number;
  /** Whether this star forms part of the central glowing heart constellation */
  partOfHeart: boolean;
  tier: DiscoveryTier;
  secretId?: string;
  isPlaceholder?: boolean;
}

export interface BirthdayGardenConfig {
  title: string;
  subtitle: string;
  candleCount: number;
  wishPrompt: string;
  blowActionLabel: string;
  postWishTitle: string;
  postWishMessage: string;
  recordedAudioSrc?: string;
  /** Secret petal message revealed by tapping the glowing moonflower */
  secretMoonflower: {
    secretId: string;
    tapsRequired: number;
    title: string;
    message: string;
    recordedAudioSrc?: string;
  };
  isPlaceholder?: boolean;
}

export interface DreamLetter {
  id: string;
  envelopeTitle: string;
  envelopeSubtitle: string;
  waxSealSymbol: 'star' | 'heart' | 'moon' | 'spark';
  salutation: string;
  paragraphs: string[];
  closing: string;
  signature: string;
  recordedAudioSrc?: string;
  tier: DiscoveryTier;
  unlockCondition?: UnlockCondition;
  isPlaceholder?: boolean;
}

export interface MusicBoxItem {
  id: string;
  title: string;
  description: string;
  /** Real audio file in /public/media/audio/music-boxes/ */
  audioSrc: string;
  /** Built-in gentle WebAudio celesta fallback melody if audioSrc is not yet added */
  fallbackMelodyKey: 'starlight-waltz' | 'midnight-lullaby' | 'moonbeam-chime';
  unlockNote?: string;
  tier: DiscoveryTier;
  unlockCondition?: UnlockCondition;
  isPlaceholder?: boolean;
}

export interface DreamRoomConfig {
  title: string;
  subtitle: string;
  letters: DreamLetter[];
  musicBoxes: MusicBoxItem[];
  keepsakeSecret: {
    secretId: string;
    title: string;
    prompt: string;
    revealedTitle: string;
    revealedMessage: string;
    recordedAudioSrc?: string;
  };
}

export interface OurTomorrowConfig {
  title: string;
  subtitle: string;
  /** Three quiet celestial reflections revealed along the starlight pathway */
  pathwayReflections: [string, string, string];
  promiseLetter: {
    eyebrow: string;
    title: string;
    salutation: string;
    paragraphs: string[];
    birthdayWish: string;
    closingLine: string;
    signature: string;
    recordedAudioSrc?: string;
  };
  isPlaceholder?: boolean;
}

export interface UnlockPuzzle {
  id: string;
  title: string;
  question: string;
  /** Case-insensitive accepted answers (punctuation & extra spaces are ignored) */
  acceptedAnswers: string[];
  /** Warm clue shown inside the puzzle modal */
  clue: string;
  /** Extra hint Bobo's Little Messenger can offer */
  companionHint: string;
  successMessage: string;
}

export interface SecretDiscoveryMeta {
  id: string;
  title: string;
  locationLabel: string;
  destination: DestinationId | 'universe';
  toastMessage: string;
  companionHint: string;
  rewardTitle: string;
  rewardMessage: string;
  recordedAudioSrc?: string;
}

export interface DestinationSummary {
  id: DestinationId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  /** 3D orbital anchor coordinates in the Universe scene */
  position3D: [number, number, number];
  /** 2D percentage coordinates (0–100) for the 2D Celestial Fallback map */
  position2D: { x: number; y: number };
  accentColor: string;
}

export interface CompanionConfig {
  name: string;
  roleDescription: string;
  /** Ambient whispered lines that appear gently above the companion orb */
  ambientWhispers: string[];
  /** Context-aware greetings per active website stage */
  stageGreetings: Record<WebsiteAct, string>;
  /** Legacy destination greetings preserved for backward compatibility */
  destinationGreetings: Record<DestinationId | 'universe', string>;
  /**
   * Grounded facts ONLY. The AI companion is strictly instructed never to
   * invent personal memories beyond what is explicitly listed here.
   */
  knowledgeFacts: string[];
  /** Playful replies when asked about something not in knowledgeFacts */
  unknownFactReplies: string[];
  /** Quick-tap prompt chips shown in the companion drawer */
  quickPrompts: string[];
}

export interface PhotoBookSpread {
  id: string;
  /** Typewriter message displayed softly above the open photo book */
  typewriterNote: string;
  leftPhoto: {
    imageSrc: string;
    caption: string;
    atmosphereHue?: 'sapphire' | 'lavender' | 'silver' | 'rose';
    /** CSS object-position to keep faces perfectly framed (e.g. "center 22%") */
    objectPosition?: string;
  };
  rightPhoto: {
    imageSrc: string;
    caption: string;
    atmosphereHue?: 'sapphire' | 'lavender' | 'silver' | 'rose';
    /** CSS object-position to keep faces perfectly framed (e.g. "center 22%") */
    objectPosition?: string;
  };
  /** Optional recorded voice clip for this spread */
  recordedAudioSrc?: string;
}

export interface ParticleIntroConfig {
  /** Words morphed sequentially by glowing particles before forming a heart */
  sequence: string[];
  /** Letters falling softly in the vertical Matrix rain */
  rainText: string;
  /** Optional audio/mp4 clip containing the 3-2-1 countdown & song drop */
  countdownAudio?: {
    src: string;
    /** Exact start offset in seconds (skips before "3!") */
    startTimeSec: number;
    /** When to begin gentle fade-out before any clip outro */
    fadeStartSec: number;
    /** Hard stop in seconds (stops cleanly before TikTok outro chime) */
    endTimeSec: number;
  };
}

export interface PlaylistTrack {
  id: string;
  rank: number;
  title: string;
  artist: string;
  /** Optional listening highlight shown on the #1 spotlight card */
  badge?: string;
  /** Short poetic note accompanying this track */
  note: string;
  /** HD square cover image path relative to /public */
  coverSrc: string;
  /** Verified official YouTube video ID for inline playback */
  youtubeEmbedId: string;
  /** Direct YouTube Music URL for listening in YouTube Music */
  youtubeMusicUrl: string;
  /** Optional local MP3 clip in /public/media/audio/playlist/ */
  localAudioSrc?: string;
}

export interface PlaylistConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  tracks: PlaylistTrack[];
}

export type OpenWhenSealTone = 'rose' | 'lavender' | 'crimson' | 'gold' | 'indigo';

export interface OpenWhenEnvelope {
  id: string;
  /** Prompt displayed on the sealed envelope, e.g. "Open when you need a smile" */
  prompt: string;
  /** Quiet one-line hint beneath the prompt */
  teaser: string;
  /** Color of the hand-stamped wax seal medallion */
  sealTone: OpenWhenSealTone;
  /** Minimal emblem stamped into the wax seal */
  sealMark: string;
  salutation: string;
  paragraphs: string[];
  closing: string;
  signature: string;
  /** Optional recorded voice clip in /public/media/audio/letters/ */
  recordedAudioSrc?: string;
}

export interface OpenWhenConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  envelopes: OpenWhenEnvelope[];
}

export interface ExperienceContentConfig {
  recipient: {
    fullName: string;
    shortName: string;
  };
  sender: {
    displayName: string;
  };
  projectTitle: string;
  particleIntro: ParticleIntroConfig;
  backgroundSong: {
    src: string;
    title: string;
  };
  bookCover: {
    title: string;
    subtitle: string;
  };
  bookSpreads: PhotoBookSpread[];
  playlist: PlaylistConfig;
  openWhen: OpenWhenConfig;
  invitation: {
    preludeLine: string;
    supportingMessage: string;
    ctaLabel: string;
    returningCtaLabel: string;
  };
  videos: {
    firstVideo: VideoStageConfig;
    personalBirthdayVideo: VideoStageConfig;
  };
  ambientAudio: {
    src: string;
    label: string;
  };
  destinations: DestinationSummary[];
  memories: MemoryItem[];
  observatoryStars: ObservatoryStar[];
  birthdayGarden: BirthdayGardenConfig;
  dreamRoom: DreamRoomConfig;
  ourTomorrow: OurTomorrowConfig;
  unlockPuzzles: Record<string, UnlockPuzzle>;
  secretDiscoveries: Record<string, SecretDiscoveryMeta>;
  companion: CompanionConfig;
}
