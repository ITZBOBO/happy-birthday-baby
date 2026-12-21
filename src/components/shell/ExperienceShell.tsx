'use client';

import { useCallback, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { EXPERIENCE_CONTENT } from '@/config/content';
import { audioManager } from '@/lib/audioManager';
import { StarryNightCanvas } from '@/components/experience/StarryNightCanvas';
import { BackgroundMusicToggle } from '@/components/experience/BackgroundMusicToggle';
import { ParticleIntroStage } from '@/components/experience/ParticleIntroStage';
import { CelebrationStage } from '@/components/experience/CelebrationStage';
import { FlipPhotoBookStage } from '@/components/experience/FlipPhotoBookStage';
import { PhotoHeartFinaleStage } from '@/components/experience/PhotoHeartFinaleStage';
import { StageVideoCard } from '@/components/stages/StageVideoCard';
import { StageTransitionBridge } from '@/components/stages/StageTransitionBridge';
import { AudioNowPlayingBar } from '@/components/shell/AudioNowPlayingBar';
import { DiscoveryToast } from '@/components/shell/DiscoveryToast';
import { CompanionOrb } from '@/components/companion/CompanionOrb';
import styles from './ExperienceShell.module.css';

type FlowAct =
  | 'particle-intro'
  | 'celebration'
  | 'photo-book'
  | 'heart-finale'
  | 'video-one'
  | 'transition-bridge'
  | 'video-two';

/**
 * Unified, silky-60fps Birthday Experience Shell for Ayomi Kemisola:
 * 1. Immediate 3-2-1 HAPPY BIRTHDAY TO AYOMI KEMISOLA ♥ Matrix Rain & Particle Morph
 * 2. Starry Night Cute Celebration Moment
 * 3. Interactive 3D Perspective Flipping Photo Book + Typewriter Love Notes
 * 4. 3D Floating Photo Heart Mosaic Finale + Seamless Personal Videos & Final Promise Letter
 */
export function ExperienceShell() {
  const [act, setAct] = useState<FlowAct>('particle-intro');
  const [introRunKey, setIntroRunKey] = useState(0);

  const isVideoAct = act === 'video-one' || act === 'video-two';
  const showStarryCanvas = act !== 'particle-intro';
  const showFloatingHearts =
    act === 'celebration' || act === 'photo-book' || act === 'heart-finale';

  const goTo = useCallback((next: FlowAct) => {
    audioManager.stopAll();
    setAct(next);
  }, []);

  const handleReplayAll = useCallback(() => {
    audioManager.stopAll();
    setIntroRunKey((k) => k + 1);
    setAct('particle-intro');
  }, []);

  return (
    <main className={styles.shell}>
      {showStarryCanvas && <StarryNightCanvas showFloatingHearts={showFloatingHearts} />}

      {act !== 'particle-intro' && <BackgroundMusicToggle mutedForVideo={isVideoAct} />}

      <AnimatePresence mode="wait">
        {act === 'particle-intro' && (
          <ParticleIntroStage
            key={`particle-intro-${introRunKey}`}
            onComplete={() => goTo('celebration')}
          />
        )}

        {act === 'celebration' && (
          <CelebrationStage
            key="act-celebration"
            onContinue={() => goTo('photo-book')}
          />
        )}

        {act === 'photo-book' && (
          <FlipPhotoBookStage
            key="act-photo-book"
            onComplete={() => goTo('heart-finale')}
          />
        )}

        {act === 'heart-finale' && (
          <PhotoHeartFinaleStage
            key="act-heart-finale"
            onOpenVideos={() => goTo('video-one')}
            onOpenAlbum={() => goTo('photo-book')}
            onReplayAll={handleReplayAll}
          />
        )}

        {act === 'video-one' && (
          <StageVideoCard
            key="act-video-one"
            config={EXPERIENCE_CONTENT.videos.firstVideo}
            continueLabel="Continue to next moment"
            onComplete={() => goTo('transition-bridge')}
          />
        )}

        {act === 'transition-bridge' && (
          <StageTransitionBridge
            key="act-transition-bridge"
            message={
              EXPERIENCE_CONTENT.videos.firstVideo.afterTransitionMessage ??
              'Okay... I have one more thing to show you.'
            }
            onContinue={() => goTo('video-two')}
          />
        )}

        {act === 'video-two' && (
          <StageVideoCard
            key="act-video-two"
            config={EXPERIENCE_CONTENT.videos.personalBirthdayVideo}
            continueLabel="Return to your heart finale"
            onComplete={() => goTo('heart-finale')}
          />
        )}
      </AnimatePresence>

      <AudioNowPlayingBar />
      <DiscoveryToast />

      {/* Subtle floating Bobo's Little Messenger tucked peacefully once in album or finale */}
      {(act === 'photo-book' || act === 'heart-finale') && <CompanionOrb />}
    </main>
  );
}
