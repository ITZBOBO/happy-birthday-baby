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
    sequence: ['3', '2', '1', 'HAPPY', 'BIRTHDAY', 'TO', 'AYOMI', 'KEMISOLA'],
    rainText: 'HAPPYBIRTHDAYAYOMIKEMISOLA♥✨',
    countdownAudio: {
      src: '/media/audio/special/countdown-sound.mp4',
      startTimeSec: 0.9,
      fadeStartSec: 11.4,
      endTimeSec: 12.45,
    },
  },

  // --------------------------------------------------------------------------
  // BACKGROUND ROMANTIC SONG (Optional MP3 in public/media/audio/special/)
  // Built-in gentle celesta chord progression plays softly if file isn't added yet
  // --------------------------------------------------------------------------
  backgroundSong: {
    src: '/media/audio/special/background-song.mp3',
    title: 'Birthday Starlight',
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
      typewriterNote: 'Happy Birthday, Ayomi Kemisola ♥',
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
      birthdayWish: 'Happy Birthday, Ayomi Kemisola. May this year shine as brightly as you do.',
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
      'A tiny glowing celestial star who guides Ayomi Kemisola around her birthday universe with warmth, playfulness, and gentle hints.',
    ambientWhispers: [
      "You're just getting started 🤭",
      "There's something special hiding around here.",
      'Someone put a lot of love into this little world.',
      'Would you like a hint?',
      'Every island has its own quiet little magic.',
    ],
    destinationGreetings: {
      universe:
        'Welcome to your little universe, Ayomi ✨ Tap any glowing island—or ask me if you want a hint about hidden stars.',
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
      'This entire interactive universe is titled "A World Made For You" and was created as a birthday gift specifically for Ayomi Kemisola.',
      'The creator goes by Bobo (configurable in src/config/content.ts).',
      'There are five destinations in this universe: Memory Island, Heart Observatory, Birthday Garden, Dream Room, and Our Tomorrow.',
      'Lighting stars in the Heart Observatory unlocks a special memory on Memory Island (at 3 stars) and a silver music box in the Dream Room (at 5 stars).',
      'There is a locked envelope in the Dream Room protected by a gentle riddle whose answer is her own name.',
      'There are four hidden secret discoveries tucked across the universe: a shy wandering star in the open galaxy sky, a faint whispering star in the Heart Observatory, a midnight moonflower in the Birthday Garden, and a starlight keepsake jar in the Dream Room.',
      'The final destination, Our Tomorrow, holds a heartfelt birthday promise letter about love, appreciation, support, and future memories together.',
      'Note to owner: Add any real shared facts, favourite treats, or approved hints here so the companion can warmly reference them without ever making anything up.',
    ],
    unknownFactReplies: [
      "Ooh, Bobo kept that one just between the two of you—he didn't tell a little star like me! 🤭",
      "Hmm, I only know the starlight secrets Bobo whispered to me, and that isn't one of them. Ask him directly—I bet he'll smile.",
      "My tiny celestial memory doesn't have that one! Want a hint about one of the hidden surprises in this universe instead? ✨",
    ],
    quickPrompts: [
      'Give me a hint ✨',
      'What can I explore here?',
      'Are there any secrets?',
      'Tell me about this world',
    ],
  },
};
