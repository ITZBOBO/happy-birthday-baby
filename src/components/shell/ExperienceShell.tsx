'use client';

import { useCallback, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import type { WebsiteAct } from '@/config/content.types';
import { audioManager } from '@/lib/audioManager';
import { StarryNightCanvas } from '@/components/experience/StarryNightCanvas';
import { BackgroundMusicToggle } from '@/components/experience/BackgroundMusicToggle';
import { ParticleIntroStage } from '@/components/experience/ParticleIntroStage';
import { CelebrationStage } from '@/components/experience/CelebrationStage';
import { FlipPhotoBookStage } from '@/components/experience/FlipPhotoBookStage';
import { PlaylistLoungeStage } from '@/components/experience/PlaylistLoungeStage';
import { OpenWhenStage } from '@/components/experience/OpenWhenStage';
import { PhotoHeartFinaleStage } from '@/components/experience/PhotoHeartFinaleStage';
import { AudioNowPlayingBar } from '@/components/shell/AudioNowPlayingBar';
import { DiscoveryToast } from '@/components/shell/DiscoveryToast';
import { CompanionOrb } from '@/components/companion/CompanionOrb';
import styles from './ExperienceShell.module.css';

export function ExperienceShell() {
  const [act, setAct] = useState<WebsiteAct>('particle-intro');
  const [introRunKey, setIntroRunKey] = useState(0);
  const [isPlaylistPlaying, setIsPlaylistPlaying] = useState(false);

  const showStarryCanvas = act !== 'particle-intro';
  const showFloatingHearts =
    act === 'celebration' ||
    act === 'photo-book' ||
    act === 'playlist' ||
    act === 'open-when' ||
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
        <BackgroundMusicToggle mutedForVideo={isPlaylistPlaying} />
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

        {act === 'open-when' && (
          <OpenWhenStage
            key="act-open-when"
            onBack={() => goTo('heart-finale')}
          />
        )}

        {act === 'heart-finale' && (
          <PhotoHeartFinaleStage
            key="act-heart-finale"
            onOpenAlbum={() => goTo('photo-book')}
            onOpenPlaylist={() => goTo('playlist')}
            onOpenWhen={() => goTo('open-when')}
            onReplayAll={handleReplayAll}
          />
        )}
      </AnimatePresence>

      <AudioNowPlayingBar />
      <DiscoveryToast />

      {/* Floating Bobo's Little Messenger aware of the current website stage */}
      {(act === 'celebration' ||
        act === 'photo-book' ||
        act === 'playlist' ||
        act === 'open-when' ||
        act === 'heart-finale') && (
        <CompanionOrb currentAct={act} onNavigateAct={handleCompanionNavigate} />
      )}
    </main>
  );
}
