'use client';

import { useCallback, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { EXPERIENCE_CONTENT } from '@/config/content';
import type { WebsiteAct } from '@/config/content.types';
import { audioManager } from '@/lib/audioManager';
import { StarryNightCanvas } from '@/components/experience/StarryNightCanvas';
import { BackgroundMusicToggle } from '@/components/experience/BackgroundMusicToggle';
import { ParticleIntroStage } from '@/components/experience/ParticleIntroStage';
import { CelebrationStage } from '@/components/experience/CelebrationStage';
import { FlipPhotoBookStage } from '@/components/experience/FlipPhotoBookStage';
import { PlaylistLoungeStage } from '@/components/experience/PlaylistLoungeStage';
import { PhotoHeartFinaleStage } from '@/components/experience/PhotoHeartFinaleStage';
import { StageVideoCard } from '@/components/stages/StageVideoCard';
import { StageTransitionBridge } from '@/components/stages/StageTransitionBridge';
import { AudioNowPlayingBar } from '@/components/shell/AudioNowPlayingBar';
import { DiscoveryToast } from '@/components/shell/DiscoveryToast';
import { CompanionOrb } from '@/components/companion/CompanionOrb';
import styles from './ExperienceShell.module.css';

export function ExperienceShell() {
  const [act, setAct] = useState<WebsiteAct>('particle-intro');
  const [introRunKey, setIntroRunKey] = useState(0);
  const [isPlaylistPlaying, setIsPlaylistPlaying] = useState(false);

  const isVideoAct = act === 'video-one' || act === 'video-two';
  const showStarryCanvas = act !== 'particle-intro';
  const showFloatingHearts =
    act === 'celebration' ||
    act === 'photo-book' ||
    act === 'playlist' ||
    act === 'heart-finale';

  const goTo = useCallback((next: WebsiteAct) => {
    audioManager.stopAll();
    setIsPlaylistPlaying(false);
    setAct(next);
  }, []);

  const handleReplayAll = useCallback(() => {
    audioManager.stopAll();
    setIsPlaylistPlaying(false);
    setIntroRunKey((k) => k + 1);
    setAct('particle-intro');
  }, []);

  const handleCompanionNavigate = useCallback(
    (target: WebsiteAct) => {
      if (target === 'particle-intro') {
        handleReplayAll();
        return;
      }
      goTo(target);
    },
    [goTo, handleReplayAll]
  );

  return (
    <main className={styles.shell}>
      {showStarryCanvas && <StarryNightCanvas showFloatingHearts={showFloatingHearts} />}

      {act !== 'particle-intro' && (
        <BackgroundMusicToggle mutedForVideo={isVideoAct || isPlaylistPlaying} />
      )}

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
            onComplete={() => goTo('playlist')}
          />
        )}

        {act === 'playlist' && (
          <PlaylistLoungeStage
            key="act-playlist"
            onContinue={() => goTo('heart-finale')}
            onBackToAlbum={() => goTo('photo-book')}
            onPlaybackActiveChange={setIsPlaylistPlaying}
          />
        )}

        {act === 'heart-finale' && (
          <PhotoHeartFinaleStage
            key="act-heart-finale"
            onOpenVideos={() => goTo('video-one')}
            onOpenAlbum={() => goTo('photo-book')}
            onOpenPlaylist={() => goTo('playlist')}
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

      {/* Floating Bobo's Little Messenger aware of the current website stage */}
      {(act === 'celebration' ||
        act === 'photo-book' ||
        act === 'playlist' ||
        act === 'heart-finale') && (
        <CompanionOrb currentAct={act} onNavigateAct={handleCompanionNavigate} />
      )}
    </main>
  );
}
