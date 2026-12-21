import type { ExperienceContentConfig } from './content.types';

/**
 * ============================================================================
 * A WORLD MADE FOR YOU — CENTRAL PERSONALIZATION FILE
 * ============================================================================
 * Edit this single file to customize names, captions, letters, reasons,
 * puzzles, voice recordings, video paths, and companion knowledge.
 *
 * See `ASSET_GUIDE.md` in the project root for step-by-step media instructions.
 *
 * Note: Placeholder entries below are intentionally written as warm, sincere
 * celestial placeholders without inventing fake personal memories. Replace
 * them with your real photos, stories, dates, and voice recordings anytime.
 * ============================================================================
 */

export const EXPERIENCE_CONTENT: ExperienceContentConfig = {
  projectTitle: 'A World Made For You',

  recipient: {
    fullName: 'Ayomi Kemisola',
    shortName: 'Ayomi',
  },

  sender: {
    displayName: 'Bobo',
  },

  // --------------------------------------------------------------------------
  // ACT 1: PARTICLE MATRIX RAIN & COUNTDOWN MORPH
  // --------------------------------------------------------------------------
  particleIntro: {
    sequence: ['3', '2', '1', 'HAPPY', 'BIRTHDAY', 'TO', 'AYOMIDE ❤️', 'KEMISOLA'],
    rainText: 'HAPPYBIRTHDAYAYOMIDEKEMISOLA♥✨',
    countdownAudio: {
      src: '/media/audio/special/countdown-sound.mp4',
      startTimeSec: 0.9,
      fadeStartSec: 11.4,
      endTimeSec: 12.45,
    },
  },

  // --------------------------------------------------------------------------
  // BACKGROUND ROMANTIC SONG (Plays seamlessly right after the 3-2-1 intro)
  // Built-in gentle celesta chord progression plays softly if file is missing
  // --------------------------------------------------------------------------
  backgroundSong: {
    src: '/media/audio/special/background-song.mp4',
    title: 'Only Me & You',
  },

  // --------------------------------------------------------------------------
  // ACT 3: INTERACTIVE 3D FLIPPING PHOTO BOOK SPREADS
  // Replace captions & drop real photos in `public/media/photos/`
  // --------------------------------------------------------------------------
  bookCover: {
    title: 'For Ayomi Kemisola',
    subtitle: 'Tap to open your keepsake album',
  },

  bookSpreads: [
    {
      id: 'spread-01',
      typewriterNote: 'Happy Birthday, My Baby ♥',
      leftPhoto: {
        imageSrc: '/media/photos/ayomi-02.jpg',
        caption: 'Your smile turns ordinary sunshine into magic.',
        atmosphereHue: 'rose',
        objectPosition: 'center 72%',
      },
      rightPhoto: {
        imageSrc: '/media/photos/ayomi-09.jpg',
        caption: 'Radiant, warm, and effortlessly unforgettable.',
        atmosphereHue: 'sapphire',
        objectPosition: 'center 58%',
      },
      recordedAudioSrc: '/media/audio/memories/memory-01.mp3',
    },
    {
      id: 'spread-02',
      typewriterNote:
        "As long as you're smiling, I'm happy. Keep shining boldly in every room you enter.",
      leftPhoto: {
        imageSrc: '/media/photos/ayomi-12.jpg',
        caption: 'So proud of everything you are and everything you are becoming.',
        atmosphereHue: 'lavender',
        objectPosition: 'center 28%',
      },
      rightPhoto: {
        imageSrc: '/media/photos/ayomi-03.jpg',
        caption: 'Timeless grace, pure confidence.',
        atmosphereHue: 'silver',
        objectPosition: 'center 24%',
      },
      recordedAudioSrc: '/media/audio/memories/memory-02.mp3',
    },
    {
      id: 'spread-03',
      typewriterNote: 'Effortless warmth, calm energy, and a beauty that never even has to try.',
      leftPhoto: {
        imageSrc: '/media/photos/ayomi-01.jpg',
        caption: 'The kind of warmth that stays long after the moment passes.',
        atmosphereHue: 'sapphire',
        objectPosition: 'center 30%',
      },
      rightPhoto: {
        imageSrc: '/media/photos/ayomi-07.jpg',
        caption: 'Soft, serene, and completely captivating.',
        atmosphereHue: 'lavender',
        objectPosition: 'center 78%',
      },
    },
    {
      id: 'spread-04',
      typewriterNote: 'I love your playful spirit just as much as your quiet grace.',
      leftPhoto: {
        imageSrc: '/media/photos/ayomi-04.jpg',
        caption: 'Always bringing laughter and lightness.',
        atmosphereHue: 'rose',
        objectPosition: 'center 32%',
      },
      rightPhoto: {
        imageSrc: '/media/photos/ayomi-06.jpg',
        caption: 'Playful, authentic, and unapologetically you.',
        atmosphereHue: 'sapphire',
        objectPosition: 'center 40%',
      },
    },
    {
      id: 'spread-05',
      typewriterNote: 'Every version of you—bold, soft, silly, serene—is my favourite.',
      leftPhoto: {
        imageSrc: '/media/photos/ayomi-05.jpg',
        caption: 'A gentle look that says everything without a word.',
        atmosphereHue: 'lavender',
        objectPosition: 'center 28%',
      },
      rightPhoto: {
        imageSrc: '/media/photos/ayomi-10.jpg',
        caption: 'Golden curls and the sweetest glow.',
        atmosphereHue: 'rose',
        objectPosition: 'center 34%',
      },
    },
    {
      id: 'spread-06',
      typewriterNote:
        'May this new year bring you soft mornings, proud milestones, and endless peace.',
      leftPhoto: {
        imageSrc: '/media/photos/ayomi-08.jpg',
        caption: 'Soft morning light suits you so well.',
        atmosphereHue: 'silver',
        objectPosition: 'center 34%',
      },
      rightPhoto: {
        imageSrc: '/media/photos/ayomi-13.jpg',
        caption: 'Effortlessly cool wherever the day takes you.',
        atmosphereHue: 'sapphire',
        objectPosition: 'center 30%',
      },
    },
    {
      id: 'spread-07',
      typewriterNote:
        'And those eyes—always holding so much depth and light. Happy Birthday, my love ♥',
      leftPhoto: {
        imageSrc: '/media/photos/ayomi-11.jpg',
        caption: 'Every glance tells a story.',
        atmosphereHue: 'lavender',
        objectPosition: 'center 50%',
      },
      rightPhoto: {
        imageSrc: '/media/photos/ayomi-09.jpg',
        caption: 'Here is to celebrating you today and always, Ayomi Kemisola.',
        atmosphereHue: 'rose',
        objectPosition: 'center 58%',
      },
    },
  ],

  // --------------------------------------------------------------------------
  // ACT 4: YOUR TOP 5 SOUNDTRACK
  // --------------------------------------------------------------------------
  playlist: {
    eyebrow: 'Your Top Songs',
    title: 'Your Soundtrack',
    subtitle: 'The five songs you play the most.',
    tracks: [
      {
        id: 'track-01-revival',
        rank: 1,
        title: 'REVIVAL',
        artist: 'Anendlessocean',
        badge: '25 min',
        note: 'Your #1 on repeat. 25 minutes of pure life.',
        coverSrc: '/media/playlist/revival.jpg',
        youtubeEmbedId: 'Vptl4og6L2g',
        youtubeMusicUrl: 'https://music.youtube.com/watch?v=nrb3dNx2Gok',
        localAudioSrc: '/media/audio/playlist/revival.mp3',
      },
      {
        id: 'track-02-prayer-no-dey-kill',
        rank: 2,
        title: 'Prayer No Dey Kill',
        artist: 'Akinwande Philip Okikijesu',
        note: 'Joy and strength in every single verse.',
        coverSrc: '/media/playlist/prayer-no-dey-kill.jpg',
        youtubeEmbedId: '8MFHCO1JbCs',
        youtubeMusicUrl: 'https://music.youtube.com/watch?v=sWiDCI8WtO0',
        localAudioSrc: '/media/audio/playlist/prayer-no-dey-kill.mp3',
      },
      {
        id: 'track-03-reckless-lover',
        rank: 3,
        title: 'Reckless Lover',
        artist: 'Paul Tomisin',
        note: 'Soft, wholehearted worship for quiet moments.',
        coverSrc: '/media/playlist/reckless-lover.jpg',
        youtubeEmbedId: 'ihRjJ1bmS1k',
        youtubeMusicUrl: 'https://music.youtube.com/watch?v=YF9QN0ak1qg',
        localAudioSrc: '/media/audio/playlist/reckless-lover.mp3',
      },
      {
        id: 'track-04-rahama-live',
        rank: 4,
        title: 'Rahama (Live)',
        artist: 'kaestrings',
        note: 'Grace and peace in every note.',
        coverSrc: '/media/playlist/rahama-live.jpg',
        youtubeEmbedId: 'KsRQqmzzOAc',
        youtubeMusicUrl: 'https://music.youtube.com/watch?v=KsRQqmzzOAc',
        localAudioSrc: '/media/audio/playlist/rahama-live.mp3',
      },
      {
        id: 'track-05-judah-live',
        rank: 5,
        title: 'Judah (Live)',
        artist: 'Dunsin Oyekan',
        note: 'Big praise energy for your new year.',
        coverSrc: '/media/playlist/judah-live.jpg',
        youtubeEmbedId: 'eUNFNSf4fVw',
        youtubeMusicUrl: 'https://music.youtube.com/watch?v=TPruCZJWEQw',
        localAudioSrc: '/media/audio/playlist/judah-live.mp3',
      },
    ],
  },

  // --------------------------------------------------------------------------
  // "OPEN WHEN..." WAX-SEALED MINI LETTERS (Revisit anytime after today)
  // Edit any prompt, paragraph, or add optional voice clips in /media/audio/letters/
  // --------------------------------------------------------------------------
  openWhen: {
    eyebrow: 'Letters For Later',
    title: 'Open When…',
    subtitle: 'Keep this link close. Break a seal whenever the moment calls for it.',
    envelopes: [
      {
        id: 'open-when-smile',
        prompt: 'Open when you need a smile',
        teaser: 'A quick reminder of the light you carry.',
        sealTone: 'rose',
        sealMark: '♥',
        salutation: 'Hey my baby,',
        paragraphs: [
          'If today feels a little too serious, pause for five seconds and remember how effortlessly your smile changes the whole atmosphere around you.',
          'You do not have to try so hard to be wonderful. Just being yourself has already been one of my favorite things to witness.',
          'Now go look in the mirror once, take a deep breath, and let yourself smile. You deserve every bit of joy coming your way.',
        ],
        closing: 'Always cheering for you,',
        signature: 'Bobo',
        recordedAudioSrc: '/media/audio/letters/open-when-smile.mp3',
      },
      {
        id: 'open-when-heavy',
        prompt: 'Open when the day feels heavy',
        teaser: 'For the quiet evenings when you just need to exhale.',
        sealTone: 'lavender',
        sealMark: '✦',
        salutation: 'My dearest Ayomide,',
        paragraphs: [
          'You do not have to carry everything at once, and you do not have to pretend to be strong every single hour of the day.',
          'Whatever tried to drain your peace today does not get the final word over you. Put your shoulders down, drink some water, and let tonight be gentle.',
          'I am proud of your grace, even on the days you feel tired. You are deeply loved and you never have to walk through hard seasons alone.',
        ],
        closing: 'Right here beside you,',
        signature: 'Bobo',
        recordedAudioSrc: '/media/audio/letters/open-when-heavy.mp3',
      },
      {
        id: 'open-when-miss-me',
        prompt: 'Open when you miss me',
        teaser: 'Close your eyes for a second and read this slowly.',
        sealTone: 'crimson',
        sealMark: '♡',
        salutation: 'My baby,',
        paragraphs: [
          'If you opened this envelope, there is a very high chance I am already thinking about you too.',
          'Distance or a busy schedule never changes how close I hold you in my heart. Every quiet check-in, every laugh, and every small moment with you still means the world to me.',
          'Send me a message right now, even if it is just one word. I will always be glad to hear from you.',
        ],
        closing: 'Yours, always,',
        signature: 'Bobo',
        recordedAudioSrc: '/media/audio/letters/open-when-miss-me.mp3',
      },
      {
        id: 'open-when-praying',
        prompt: "Open when you're praying for your next chapter",
        teaser: 'A birthday prayer for every door ahead of you.',
        sealTone: 'gold',
        sealMark: '✧',
        salutation: 'Dear Ayomi Kemisola,',
        paragraphs: [
          'May peace guard your heart and clarity light every step you take this year. May the doors meant for you open smoothly, and may every quiet prayer you have whispered find its answer in the best way.',
          'I pray this new age brings revival to your spirit, laughter to your home, favor in your hands, and goodness that surprises you.',
          'Keep trusting, keep shining, and never shrink the size of what you are called to become.',
        ],
        closing: 'Praying with you and for you,',
        signature: 'Bobo',
        recordedAudioSrc: '/media/audio/letters/open-when-praying.mp3',
      },
      {
        id: 'open-when-midnight',
        prompt: "Open when you can't sleep at midnight",
        teaser: 'Something calm for the quiet hours.',
        sealTone: 'indigo',
        sealMark: '☽',
        salutation: 'Hey sleepyhead,',
        paragraphs: [
          'Put the overthinking down for tonight. Tomorrow does not need to be solved at midnight.',
          'Go put on REVIVAL or Rahama softly, let the room slow down, and remember how cared for you are.',
          'Close your eyes, rest well, and wake up gently. Good things are still unfolding for you.',
        ],
        closing: 'Sweet dreams, my baby,',
        signature: 'Bobo',
        recordedAudioSrc: '/media/audio/letters/open-when-midnight.mp3',
      },
    ],
  },

  // --------------------------------------------------------------------------
  // STAGE 1: THE INVITATION
  // --------------------------------------------------------------------------
  invitation: {
    preludeLine: 'A little world, made for you.',
    supportingMessage: 'I made something for you. Take your time exploring it.',
    ctaLabel: 'Open your surprise ❤️',
    returningCtaLabel: 'Return to your universe',
  },

  // --------------------------------------------------------------------------
  // STAGES 2 & 3: CINEMATIC VIDEO CARDS
  // Place real MP4 files into `public/media/videos/`
  // --------------------------------------------------------------------------
  videos: {
    firstVideo: {
      id: 'first-surprise-video',
      eyebrow: 'Chapter One',
      title: 'Before we enter the stars',
      subtitle: 'Press play and let this first moment unfold.',
      media: {
        src: '/media/videos/intro-surprise.mp4',
        posterSrc: '/media/videos/intro-surprise-poster.jpg',
        isPlaceholder: true,
      },
      placeholderNote:
        'Your first surprise video belongs in public/media/videos/intro-surprise.mp4. You can preview the transition into the next chapter whenever you are ready.',
      afterTransitionMessage: 'Okay... I have one more thing to show you.',
    },

    personalBirthdayVideo: {
      id: 'personal-birthday-video',
      eyebrow: 'Chapter Two',
      title: 'From my heart to yours',
      subtitle: 'A birthday message recorded just for you.',
      media: {
        src: '/media/videos/birthday-message.mp4',
        posterSrc: '/media/videos/birthday-message-poster.jpg',
        isPlaceholder: true,
      },
      placeholderNote:
        'Your personal recorded birthday video belongs in public/media/videos/birthday-message.mp4. Continue when you are ready to step into the universe.',
    },
  },

  ambientAudio: {
    src: '/media/audio/special/ambient-starlight.mp3',
    label: 'Midnight Starlight Ambience',
  },

  // --------------------------------------------------------------------------
  // STAGE 4: THE FIVE FLOATING DESTINATIONS
  // --------------------------------------------------------------------------
  destinations: [
    {
      id: 'memory-island',
      name: 'Memory Island',
      shortName: 'Memories',
      tagline: 'Moments held softly in starlight',
      description: 'Floating frames celebrating favourite moments, captions, and voices.',
      position3D: [-6.4, 1.3, -2.2],
      position2D: { x: 20, y: 34 },
      accentColor: '#93C5FD',
    },
    {
      id: 'heart-observatory',
      name: 'Heart Observatory',
      shortName: 'Observatory',
      tagline: 'Constellations written for you',
      description: 'Every glowing star keeps a reason, a compliment, or a quiet promise.',
      position3D: [5.8, 2.2, -3.4],
      position2D: { x: 78, y: 28 },
      accentColor: '#C4B5FD',
    },
    {
      id: 'birthday-garden',
      name: 'Birthday Garden',
      shortName: 'Garden',
      tagline: 'Make a wish beneath the midnight bloom',
      description: 'Glowing flowers, drifting light, and a birthday cake waiting for your wish.',
      position3D: [-5.2, -1.9, 3.2],
      position2D: { x: 25, y: 70 },
      accentColor: '#F5B7D1',
    },
    {
      id: 'dream-room',
      name: 'Dream Room',
      shortName: 'Dream Room',
      tagline: 'Letters, melodies, and quiet keepsakes',
      description: 'A cosy floating sanctuary holding sealed envelopes and celestial music boxes.',
      position3D: [5.6, -1.6, 2.8],
      position2D: { x: 76, y: 68 },
      accentColor: '#DDD6FE',
    },
    {
      id: 'our-tomorrow',
      name: 'Our Tomorrow',
      shortName: 'Our Tomorrow',
      tagline: 'A quiet pathway toward a promise',
      description: 'Where the stars gather slowly for the final birthday letter.',
      position3D: [0, 0.4, -7.8],
      position2D: { x: 50, y: 50 },
      accentColor: '#F8FAFC',
    },
  ],

  // --------------------------------------------------------------------------
  // DESTINATION A: MEMORY ISLAND
  // Replace captions, dates, and add real photos in `public/media/photos/`
  // --------------------------------------------------------------------------
  memories: [
    {
      id: 'memory-01',
      title: 'Golden Hour Smile',
      dateLabel: 'Favourite Portrait I',
      locationLabel: 'Ayomi Kemisola',
      caption: 'Your smile turns ordinary sunshine into magic.',
      imageSrc: '/media/photos/ayomi-02.jpg',
      recordedAudioSrc: '/media/audio/memories/memory-01.mp3',
      tier: 'open',
      atmosphereHue: 'rose',
      isPlaceholder: false,
    },
    {
      id: 'memory-02',
      title: 'Proud Milestone',
      dateLabel: 'Favourite Portrait II',
      locationLabel: 'Ayomi Kemisola',
      caption: 'So proud of everything you are and everything you are becoming.',
      imageSrc: '/media/photos/ayomi-12.jpg',
      recordedAudioSrc: '/media/audio/memories/memory-02.mp3',
      tier: 'open',
      atmosphereHue: 'lavender',
      isPlaceholder: false,
    },
    {
      id: 'memory-03',
      title: 'Timeless Grace',
      dateLabel: 'Favourite Portrait III',
      locationLabel: 'Ayomi Kemisola',
      caption: 'Effortless elegance and quiet confidence in monochrome.',
      imageSrc: '/media/photos/ayomi-03.jpg',
      tier: 'open',
      atmosphereHue: 'silver',
      isPlaceholder: false,
    },
    {
      id: 'memory-04',
      title: 'Radiant Warmth',
      dateLabel: 'Favourite Portrait IV',
      locationLabel: 'Ayomi Kemisola',
      caption: 'Radiant, warm, and effortlessly unforgettable.',
      imageSrc: '/media/photos/ayomi-09.jpg',
      tier: 'open',
      atmosphereHue: 'rose',
      isPlaceholder: false,
    },
    {
      id: 'memory-05',
      title: 'Those Eyes',
      dateLabel: 'Unlocked by Starlight',
      locationLabel: 'Ayomi Kemisola',
      caption: 'Every glance tells a story full of depth and light.',
      imageSrc: '/media/photos/ayomi-11.jpg',
      tier: 'locked',
      unlockCondition: {
        type: 'stars-lit',
        requiredCount: 3,
        prompt: 'Light 3 stars in the Heart Observatory to reveal this memory.',
      },
      atmosphereHue: 'lavender',
      isPlaceholder: false,
    },
    {
      id: 'memory-secret-01',
      title: 'Playful Spark',
      dateLabel: 'Secret Discovery',
      locationLabel: 'Ayomi Kemisola',
      caption: 'I love your playful spirit just as much as your quiet grace.',
      imageSrc: '/media/photos/ayomi-04.jpg',
      tier: 'secret',
      unlockCondition: {
        type: 'secret-trigger',
        secretId: 'secret-wandering-star',
      },
      atmosphereHue: 'sapphire',
      isPlaceholder: false,
    },
  ],

  // --------------------------------------------------------------------------
  // DESTINATION B: HEART OBSERVATORY
  // Heart-shaped constellation + surrounding celestial stars
  // --------------------------------------------------------------------------
  observatoryStars: [
    // Central glowing heart outline (clockwise starting from top cleft)
    {
      id: 'star-01',
      label: 'First Spark',
      category: 'reason',
      message:
        'Your warmth turns ordinary days into places I always want to stay.',
      x: 50,
      y: 34,
      partOfHeart: true,
      tier: 'open',
      isPlaceholder: true,
    },
    {
      id: 'star-02',
      label: 'Gentle Strength',
      category: 'compliment',
      message:
        'You carry grace and strength at the same time, even on the days you do not realize how inspiring you are.',
      x: 63,
      y: 23,
      partOfHeart: true,
      tier: 'open',
      isPlaceholder: true,
    },
    {
      id: 'star-03',
      label: 'Your Laughter',
      category: 'reason',
      message:
        'Hearing you genuinely laugh is still one of my favourite sounds in the entire world.',
      x: 76,
      y: 32,
      partOfHeart: true,
      tier: 'open',
      isPlaceholder: true,
    },
    {
      id: 'star-04',
      label: 'Kindest Heart',
      category: 'compliment',
      message:
        'The care and thoughtfulness you extend to the people you love is rare and deeply beautiful.',
      x: 74,
      y: 50,
      partOfHeart: true,
      tier: 'open',
      isPlaceholder: true,
    },
    {
      id: 'star-05',
      label: 'Steady Presence',
      category: 'promise',
      message:
        'No matter how busy or loud life gets, I want to keep being a safe, steady place for your heart.',
      x: 62,
      y: 66,
      partOfHeart: true,
      tier: 'open',
      isPlaceholder: true,
    },
    {
      id: 'star-06',
      label: 'Heart Anchor',
      category: 'promise',
      message:
        'I promise to keep noticing the little things about you—never taking a single chapter for granted.',
      x: 50,
      y: 79,
      partOfHeart: true,
      tier: 'open',
      isPlaceholder: true,
    },
    {
      id: 'star-07',
      label: 'Shared Calm',
      category: 'memory',
      message:
        'Even quiet moments with you feel full. (Swap this star with a favourite personal memory anytime.)',
      x: 38,
      y: 66,
      partOfHeart: true,
      tier: 'open',
      isPlaceholder: true,
    },
    {
      id: 'star-08',
      label: 'Effortless Beauty',
      category: 'compliment',
      message:
        'You are effortlessly captivating—not only in how you look, but in how deeply and brightly you exist.',
      x: 26,
      y: 50,
      partOfHeart: true,
      tier: 'open',
      isPlaceholder: true,
    },
    {
      id: 'star-09',
      label: 'Your Mind',
      category: 'reason',
      message:
        'I admire the way you think, dream, and see possibilities where others stop looking.',
      x: 24,
      y: 32,
      partOfHeart: true,
      tier: 'open',
      isPlaceholder: true,
    },
    {
      id: 'star-10',
      label: 'Every Tomorrow',
      category: 'promise',
      message:
        'Here is to cheering for your dreams, celebrating your wins, and walking beside you into every new year.',
      x: 37,
      y: 23,
      partOfHeart: true,
      tier: 'open',
      isPlaceholder: true,
    },
    // Faint secret star nestled near the upper nebula edge
    {
      id: 'star-secret-north',
      label: 'The Whispering Star',
      category: 'promise',
      message:
        'You spotted the faintest star in the observatory. Some feelings are too deep for loud rooms—just know you are treasured beyond measure, Ayomi Kemisola.',
      x: 87,
      y: 16,
      partOfHeart: false,
      tier: 'secret',
      secretId: 'secret-observatory-star',
      isPlaceholder: true,
    },
  ],

  // --------------------------------------------------------------------------
  // DESTINATION C: BIRTHDAY GARDEN
  // --------------------------------------------------------------------------
  birthdayGarden: {
    title: 'The Midnight Birthday Garden',
    subtitle: 'Tap the candles or hold to make your birthday wish beneath the glowing blooms.',
    candleCount: 5,
    wishPrompt: 'Close your eyes for a second, make a wish, and blow out the candles.',
    blowActionLabel: 'Make a wish & blow out candles',
    postWishTitle: 'Happy Birthday, Ayomi Kemisola ✨',
    postWishMessage:
      'May this new year bring you soft mornings, proud milestones, deep peace, laughter that lingers, and every good thing your heart quietly hopes for.',
    recordedAudioSrc: '/media/audio/special/garden-wish.mp3',
    secretMoonflower: {
      secretId: 'secret-moonflower',
      tapsRequired: 3,
      title: 'The Moonflower Awakens',
      message:
        'You noticed the quiet midnight flower blooming at the edge of the garden. Just like this bloom, you make even the quietest nights feel luminous.',
    },
    isPlaceholder: true,
  },

  // --------------------------------------------------------------------------
  // DESTINATION D: DREAM ROOM
  // --------------------------------------------------------------------------
  dreamRoom: {
    title: 'The Dream Room',
    subtitle: 'Open a wax-sealed envelope, wind a music box, or explore the keepsakes floating inside.',
    letters: [
      {
        id: 'letter-birthday',
        envelopeTitle: 'Open on Your Birthday',
        envelopeSubtitle: 'A letter waiting for today',
        waxSealSymbol: 'star',
        salutation: 'Dearest Ayomi Kemisola,',
        paragraphs: [
          'Today is yours, and I wanted to give you something that felt a little closer to how special you are—not just a passing message, but a quiet corner of the universe built with you in mind.',
          'Thank you for being yourself: for your light, your kindness, your laughter, and the genuine warmth you bring into my life simply by being in it.',
          'Take this year gently and boldly. You deserve spaces where you feel celebrated, understood, supported, and deeply loved.',
        ],
        closing: 'With all my warmth today and always,',
        signature: 'Bobo',
        recordedAudioSrc: '/media/audio/letters/letter-birthday.mp3',
        tier: 'open',
        isPlaceholder: true,
      },
      {
        id: 'letter-quiet-days',
        envelopeTitle: 'For the Quiet Nights',
        envelopeSubtitle: 'Whenever you need a reminder',
        waxSealSymbol: 'moon',
        salutation: 'Hey Ayomi,',
        paragraphs: [
          'If you ever come back to this little room on a tiring evening, I want you to remember one simple truth: you never have to carry everything by yourself.',
          'You are doing better than you think, you are valued more deeply than words catch easily, and someone is always genuinely rooting for you.',
        ],
        closing: 'Always in your corner,',
        signature: 'Bobo',
        recordedAudioSrc: '/media/audio/letters/letter-quiet-days.mp3',
        tier: 'open',
        isPlaceholder: true,
      },
      {
        id: 'letter-locked',
        envelopeTitle: 'Sealed with a Little Clue',
        envelopeSubtitle: 'Answer a sweet question to unfold',
        waxSealSymbol: 'heart',
        salutation: 'My Favourite Discovery,',
        paragraphs: [
          'You unlocked this sealed envelope! Replace these paragraphs in src/config/content.ts with a personal note, inside joke, or private birthday letter meant just for her eyes.',
          'You can also record yourself reading it and place the file at public/media/audio/letters/letter-locked.mp3 so she can listen to your voice.',
        ],
        closing: 'Yours sincerely,',
        signature: 'Bobo',
        recordedAudioSrc: '/media/audio/letters/letter-locked.mp3',
        tier: 'locked',
        unlockCondition: {
          type: 'puzzle',
          puzzleId: 'puzzle-dream-letter',
        },
        isPlaceholder: true,
      },
    ],
    musicBoxes: [
      {
        id: 'music-box-01',
        title: 'Starlight Music Box',
        description: 'Wind to play a soft midnight celesta surprise (or your own audio clip).',
        audioSrc: '/media/audio/music-boxes/melody-01.mp3',
        fallbackMelodyKey: 'starlight-waltz',
        tier: 'open',
        isPlaceholder: true,
      },
      {
        id: 'music-box-02',
        title: 'Silver Moon Lullaby',
        description: 'Unlocks after lighting 5 stars in the Heart Observatory.',
        audioSrc: '/media/audio/music-boxes/melody-02.mp3',
        fallbackMelodyKey: 'midnight-lullaby',
        tier: 'locked',
        unlockCondition: {
          type: 'stars-lit',
          requiredCount: 5,
          prompt: 'Light 5 stars in the Heart Observatory to wind this silver music box.',
        },
        isPlaceholder: true,
      },
    ],
    keepsakeSecret: {
      secretId: 'secret-keepsake-jar',
      title: 'Starlight Keepsake Jar',
      prompt: 'Tap gently to catch the fireflies inside',
      revealedTitle: 'A Pocket Full of Starlight',
      revealedMessage:
        'Secret unlocked! Every little sparkle inside this jar stands for a small moment yet to come—ordinary afternoons, spontaneous laughs, and milestones we have not even reached yet.',
    },
  },

  // --------------------------------------------------------------------------
  // DESTINATION E: OUR TOMORROW — THE FINAL PROMISE
  // Sincere, mature commitment & love (not a marriage proposal)
  // --------------------------------------------------------------------------
  ourTomorrow: {
    title: 'Our Tomorrow',
    subtitle: 'Slow down for a moment. Follow the light to the heart of this little world.',
    pathwayReflections: [
      'Every star in this sky was placed with intention.',
      'Not to impress you for a minute, but to remind you how deeply you are appreciated.',
      'And the best part is how many memories are still ahead of us.',
    ],
    promiseLetter: {
      eyebrow: 'A Promise',
      title: 'To Keep Choosing You, Every Season',
      salutation: 'Ayomi Kemisola,',
      paragraphs: [
        'If this little universe could hold only one message, it would be this: knowing you and loving you is one of the truest gifts of my life.',
        'I do not take your heart, your time, or your presence lightly. I admire who you already are, and I am genuinely excited to watch who you are still becoming.',
        'My promise to you is simple and steady: to keep showing up with honesty and care, to keep celebrating you loudly and supporting you quietly, to keep listening, laughing, growing, and creating beautiful memories with you—one chapter at a time.',
        'Whatever the coming year holds, you will not walk through it unappreciated or alone. I am grateful for today, and I am looking forward to all our tomorrows.',
      ],
      birthdayWish: 'Happy Birthday, My Baby. May this year shine as brightly as you do.',
      closingLine: 'Always with love and gratitude,',
      signature: 'Bobo',
      recordedAudioSrc: '/media/audio/special/final-promise.mp3',
    },
    isPlaceholder: true,
  },

  // --------------------------------------------------------------------------
  // LOCKED PUZZLES (Cute, gentle, forgiving matching — never frustrating!)
  // --------------------------------------------------------------------------
  unlockPuzzles: {
    'puzzle-dream-letter': {
      id: 'puzzle-dream-letter',
      title: 'A Little Celestial Riddle',
      question: 'Whose name is written across the stars of this little universe?',
      acceptedAnswers: ['ayomi', 'ayomi kemisola', 'kemisola', 'me', 'my name'],
      clue: 'Look gently at the sky—this whole world was built for her.',
      companionHint:
        'Hehe, don’t overthink it! It is literally the star of today’s birthday—your own name ✨',
      successMessage: 'The wax seal warms and opens softly for you.',
    },
  },

  // --------------------------------------------------------------------------
  // SECRET DISCOVERIES (Hidden behind delightful subtle interactions)
  // --------------------------------------------------------------------------
  secretDiscoveries: {
    'secret-wandering-star': {
      id: 'secret-wandering-star',
      title: 'The Shy Wandering Star',
      locationLabel: 'Open Galaxy Sky',
      destination: 'universe',
      toastMessage: 'You caught the shy wandering star! A secret frame unlocked on Memory Island.',
      companionHint:
        'Psst… look around the open galaxy sky for a shy silver star pulsing softly by itself. Try tapping it a few times!',
      rewardTitle: 'Wandering Star Found',
      rewardMessage:
        'You caught the shy star drifting between islands—and unlocked a hidden frame waiting for you on Memory Island.',
    },
    'secret-observatory-star': {
      id: 'secret-observatory-star',
      title: 'The Whispering Star',
      locationLabel: 'Heart Observatory',
      destination: 'heart-observatory',
      toastMessage: 'You discovered the faintest star in the Heart Observatory ✨',
      companionHint:
        'In the Heart Observatory, look far past the main heart constellation—up near the quiet upper-right edge of the dome.',
      rewardTitle: 'Whispering Star Discovered',
      rewardMessage:
        'Even the quietest star in the dome was waiting just for you to notice it.',
    },
    'secret-moonflower': {
      id: 'secret-moonflower',
      title: 'The Midnight Moonflower',
      locationLabel: 'Birthday Garden',
      destination: 'birthday-garden',
      toastMessage: 'The midnight moonflower bloomed just for you 🌸',
      companionHint:
        'In the Birthday Garden, one luminous flower glows a little softer than the rest. Give it a few gentle taps!',
      rewardTitle: 'Midnight Bloom',
      rewardMessage:
        'You coaxed the hidden moonflower awake in the Birthday Garden.',
    },
    'secret-keepsake-jar': {
      id: 'secret-keepsake-jar',
      title: 'Starlight Keepsake Jar',
      locationLabel: 'Dream Room',
      destination: 'dream-room',
      toastMessage: 'You opened the Starlight Keepsake Jar in the Dream Room ✨',
      companionHint:
        'Inside the Dream Room, look beyond the envelopes for a glowing little jar holding fireflies.',
      rewardTitle: 'Pocket of Starlight',
      rewardMessage:
        'A handful of quiet starlight saved for all the moments still ahead.',
    },
  },

  // --------------------------------------------------------------------------
  // AI BIRTHDAY COMPANION: "BOBO'S LITTLE MESSENGER"
  // Edit `knowledgeFacts` with true facts you want the companion to know.
  // --------------------------------------------------------------------------
  companion: {
    name: "Bobo's Little Messenger",
    roleDescription:
      'A tiny glowing celestial guide who knows everything about Ayomi Kemisola’s interactive birthday website—the 3-2-1 countdown, starry celebration, 3D photo album, Your Soundtrack playlist, 3D photo heart, and Final Promise.',
    ambientWhispers: [
      'Someone put a lot of love into this little website 🤭',
      'Ask me anything about this birthday world ✨',
      'Psst… tap any portrait inside the 3D heart to view it up close 💗',
      'Try tapping "Listen" in your photo album to hear the notes read aloud 🎧',
      "Don't miss Your Soundtrack & 'Read my promise' waiting below the heart 💌",
    ],
    stageGreetings: {
      'particle-intro':
        'Hold tight—the midnight 3-2-1 particle countdown is unfolding just for you, Ayomi ✨',
      celebration:
        'Happy Birthday, Ayomi ✨ You’re on the Starry Celebration stage with the candlelit wishes and ukulele kitten! Tap "Open your photo album" whenever you’re ready to flip through your keepsake book.',
      'photo-book':
        'Welcome to your 3D Flipping Photo Album, Ayomi 📖 There are 7 spreads (13 portraits of you!) with typewriter love notes above the book. Tap a page or "Turn page" to flip—and closing the final spread reveals Your Soundtrack!',
      playlist:
        'Look who paid attention to your Top Songs 🤭 Tap any of your 5 favorites—from #1 REVIVAL to Judah (Live)—to play it right here, then tap "Continue to your heart" when you’re ready for the finale!',
      'open-when':
        'These are your five wax-sealed "Open When…" letters 💌 Break a seal whenever the moment fits—whether you need a smile, had a heavy day, miss Bobo, are praying for your next chapter, or are up at midnight.',
      'heart-finale':
        'You made it to your 3D Photo Heart Finale! 💖 Move across the heart to tilt it in 3D, tap any portrait tile to open it up close, and explore "Read my promise", "Open When…", and "Your playlist" right below.',
      'video-one':
        'Sit back and enjoy this birthday moment ✨',
      'transition-bridge':
        'Pause for a heartbeat—more starlight awaits ✨',
      'video-two':
        'Enjoy this personal birthday moment, Ayomi 💌',
    },
    destinationGreetings: {
      universe:
        'Welcome to your birthday website, Ayomi ✨ Ask me anything about the 3-2-1 countdown, your 3D photo album, the glowing photo heart, the videos, or Bobo’s promise.',
      'memory-island':
        'This is Memory Island. Tap any floating frame to step inside, read the note, or listen along.',
      'heart-observatory':
        'Look up—every star in that heart holds a reason you are treasured. Try lighting them all!',
      'birthday-garden':
        'Happy Birthday! 🕯️ Tap the cake when you are ready to make a wish—and keep an eye on the glowing flowers.',
      'dream-room':
        'Cozy in here, right? Each envelope unfolds a letter, and the music boxes play little audio surprises.',
      'our-tomorrow':
        'Let’s walk slowly here. This is the quietest and most heartfelt corner of the whole universe.',
    },
    knowledgeFacts: [
      'This interactive birthday website is titled "A World Made For You" and was crafted by Bobo specifically for Ayomi Kemisola in a midnight-blue, soft-lavender, silver, and glowing blush-pink aesthetic.',
      'Act 1 (Midnight Countdown): Opens immediately with falling lavender-and-pink Matrix letter rain and morphing starlight particles locked to a real "3, 2, 1!" countdown and song drop that spells "3 → 2 → 1 → HAPPY → BIRTHDAY → TO → AYOMIDE ❤️ → KEMISOLA → ♥". It can be replayed anytime using the "Replay 3-2-1" button below the Photo Heart.',
      'Act 2 (Starry Night Celebration): Features glowing flickering candlelit "HAPPY BIRTHDAY" lettering for Ayomi Kemisola, drifting stars and floating blush hearts, and an animated ukulele-strumming kitten serenading her beneath the night sky, leading into the photo album.',
      'Act 3 (3D Flipping Photo Album): An interactive 3D perspective keepsake book titled "For Ayomi Kemisola" with a pearl cover showing two hands cradling a glowing heart. Inside are 7 full spreads featuring 13 portraits of Ayomi, each paired with a live typewriter love-note banner above the book, poetic captions on every photo, and a "Listen" toggle offering Read, AI Voice, or Bobo’s recorded voice narration.',
      'Act 4 (Your Soundtrack): Right after closing the photo album (and reachable anytime via "Your playlist"), an editorial listening lounge showcases your real YouTube Music Top 5 songs: #1 REVIVAL by Anendlessocean (25 minutes), #2 Prayer No Dey Kill by Akinwande Philip Okikijesu, #3 Reckless Lover by Paul Tomisin, #4 Rahama (Live) by kaestrings, and #5 Judah (Live) by Dunsin Oyekan. Each track plays inline via YouTube (pausing background music automatically) and links directly to YouTube Music.',
      'Act 5 (3D Photo Heart Finale): Displays all 13 of Ayomi’s portraits sculpted into a sharp 21-tile floating 3D glowing heart (18 perimeter portraits + 3 forward hero portraits) that smoothly tilts in 3D as you move or drag across it. Tapping any tile opens that photo up close in a lightbox with its caption and narration controls.',
      'Final Promise Letter: Beneath the 3D Photo Heart, tapping "Read my promise" reveals a deeply sincere letter titled "To Keep Choosing You, Every Season"—communicating love, gratitude, steady support, and excitement for future memories together (note: it is a heartfelt commitment letter, not a marriage proposal). She can read it, listen via voice/AI narration, and tap "Hold this promise in the stars" for a glowing celesta chord moment.',
      'Open When… Wax-Sealed Letters: Beneath the 3D Photo Heart, tapping "Open When…" opens five tactile wax-sealed envelopes she can return to anytime after her birthday: "Open when you need a smile", "Open when the day feels heavy", "Open when you miss me", "Open when you’re praying for your next chapter", and "Open when you can’t sleep at midnight". Opened seals are remembered automatically.',
      'Music & Audio Controls: A circular sound button in the top-right corner plays gentle birthday background music (and automatically softens during playlist playback and narration so two audio tracks never clash).',
      'Note to owner: You can add real shared facts, favorite treats, or approved birthday notes right here in src/config/content.ts so Bobo’s Little Messenger can reference them without ever inventing memories.',
    ],
    unknownFactReplies: [
      "Ooh, Bobo kept that one just between the two of you—he didn't tell a little star like me! 🤭",
      "Hmm, I only know about this birthday website and the notes Bobo shared with me. Ask him directly—I bet he'll smile ✨",
      "My tiny starlight memory only knows what's inside this website! Want a tour of your photo album, soundtrack, 3D heart, or promise instead? 💌",
    ],
    quickPrompts: [
      "What's on this website? ✨",
      'What can I do on this page?',
      'How does the photo album work?',
      'Tell me about the playlist & promise 💌',
    ],
  },
};
