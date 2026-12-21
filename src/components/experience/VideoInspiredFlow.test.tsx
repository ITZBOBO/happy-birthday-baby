import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MotionConfig } from 'framer-motion';
import { BackgroundMusicToggle } from './BackgroundMusicToggle';
import { CelebrationStage } from './CelebrationStage';
import { FlipPhotoBookStage } from './FlipPhotoBookStage';
import { ParticleIntroStage } from './ParticleIntroStage';
import { PhotoHeartFinaleStage } from './PhotoHeartFinaleStage';
import { PlaylistLoungeStage } from './PlaylistLoungeStage';
import { CompanionOrb } from '@/components/companion/CompanionOrb';
import { useExperienceStore } from '@/store/useExperienceStore';

function renderWithMotion(ui: ReactNode) {
  return render(<MotionConfig reducedMotion="always">{ui}</MotionConfig>);
}

describe('New 60fps Video-Inspired Birthday Flow', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ mode: 'browser-fallback' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        })
      )
    );

    useExperienceStore.getState().resetProgress();
  });

  it('mounts the 3-2-1 countdown audio track and shows tap-for-sound fallback when autoplay is blocked', async () => {
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockRejectedValueOnce(new Error('Autoplay blocked'))
      .mockResolvedValueOnce(undefined);
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => {});

    const onComplete = vi.fn();
    const { container } = renderWithMotion(<ParticleIntroStage onComplete={onComplete} />);

    const audio = container.querySelector('audio');
    expect(audio).not.toBeNull();
    expect(audio?.getAttribute('src')).toBe('/media/audio/special/countdown-sound.mp4');

    const tapPrompt = await screen.findByRole('button', {
      name: /Tap anywhere to start countdown with sound/i,
    });
    fireEvent.click(tapPrompt);

    await waitFor(() => {
      expect(playSpy).toHaveBeenCalledTimes(2);
      expect(
        screen.queryByRole('button', { name: /Tap anywhere to start countdown with sound/i })
      ).not.toBeInTheDocument();
    });

    playSpy.mockRestore();
    pauseSpy.mockRestore();
  });

  it('auto-plays the post-intro romantic soundtrack and pauses when muted for video', async () => {
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => {});

    const { container, rerender } = renderWithMotion(<BackgroundMusicToggle mutedForVideo={false} />);

    const audio = container.querySelector('audio');
    expect(audio).not.toBeNull();
    expect(audio?.getAttribute('src')).toBe('/media/audio/special/background-song.mp4');

    await waitFor(() => {
      expect(playSpy).toHaveBeenCalled();
    });

    rerender(
      <MotionConfig reducedMotion="always">
        <BackgroundMusicToggle mutedForVideo />
      </MotionConfig>
    );

    await waitFor(() => {
      expect(pauseSpy).toHaveBeenCalled();
    });

    playSpy.mockRestore();
    pauseSpy.mockRestore();
  });

  it('renders the starry celebration stage for Ayomi Kemisola', () => {
    const onContinue = vi.fn();
    renderWithMotion(<CelebrationStage onContinue={onContinue} />);

    expect(screen.getByText('Ayomi Kemisola')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Open your photo album/i })).toBeInTheDocument();
  });

  it('opens the 3D flipping photo book and turns cleanly through every spread with typewriter notes', async () => {
    const onComplete = vi.fn();
    renderWithMotion(<FlipPhotoBookStage onComplete={onComplete} />);

    expect(screen.getByText('For Ayomi Kemisola')).toBeInTheDocument();

    // Open cover -> Spread 1
    fireEvent.click(screen.getByRole('button', { name: /Open album/i }));
    expect(await screen.findByText(/Happy Birthday, My Baby/i)).toBeInTheDocument();

    // Flip -> Spread 2
    fireEvent.click(screen.getByRole('button', { name: /Turn page/i }));
    expect(await screen.findByText(/As long as you're smiling/i)).toBeInTheDocument();

    // Flip through remaining spreads cleanly until the final spread
    for (let i = 0; i < 5; i++) {
      fireEvent.click(screen.getByRole('button', { name: /Turn page/i }));
    }
    expect(await screen.findByText(/And those eyes/i)).toBeInTheDocument();

    // Close back cover -> leads to Midnight Playlist
    fireEvent.click(screen.getByRole('button', { name: /Close & hear your playlist/i }));
    expect(screen.getByText(/Closing/i)).toBeInTheDocument();
  });

  it('renders Ayomi’s Top 5 Midnight Vinyl Playlist, embeds YouTube playback, and transitions into the 3D Photo Heart', async () => {
    const onContinue = vi.fn();
    const onBackToAlbum = vi.fn();
    const onPlaybackActiveChange = vi.fn();

    const { container } = renderWithMotion(
      <PlaylistLoungeStage
        onContinue={onContinue}
        onBackToAlbum={onBackToAlbum}
        onPlaybackActiveChange={onPlaybackActiveChange}
      />
    );

    expect(screen.getByText('Your Soundtrack')).toBeInTheDocument();
    expect(screen.getAllByText('REVIVAL').length).toBeGreaterThan(0);
    expect(screen.getByText('Prayer No Dey Kill')).toBeInTheDocument();
    expect(screen.getByText('Reckless Lover')).toBeInTheDocument();
    expect(screen.getByText('Rahama (Live)')).toBeInTheDocument();
    expect(screen.getByText('Judah (Live)')).toBeInTheDocument();

    // Tap track #5 Judah (Live) to spin and embed official YouTube player
    fireEvent.click(screen.getByRole('button', { name: /Judah \(Live\)/i }));

    await waitFor(() => {
      const iframe = container.querySelector('iframe');
      expect(iframe).not.toBeNull();
      expect(iframe?.getAttribute('src')).toContain('youtube-nocookie.com/embed/eUNFNSf4fVw');
      expect(onPlaybackActiveChange).toHaveBeenCalledWith(true);
    });

    // Continue smoothly into the 3D Photo Heart Finale
    fireEvent.click(screen.getByRole('button', { name: /Continue to your heart/i }));
    expect(onContinue).toHaveBeenCalledTimes(1);
    expect(onPlaybackActiveChange).toHaveBeenCalledWith(false);
  });

  it('renders the 18-tile 3D photo heart finale and opens both video gateway and final promise letter', async () => {
    const onOpenVideos = vi.fn();
    const onOpenAlbum = vi.fn();
    const onOpenPlaylist = vi.fn();
    const onReplayAll = vi.fn();

    renderWithMotion(
      <PhotoHeartFinaleStage
        onOpenVideos={onOpenVideos}
        onOpenAlbum={onOpenAlbum}
        onOpenPlaylist={onOpenPlaylist}
        onReplayAll={onReplayAll}
      />
    );

    expect(screen.getByText('Happy Birthday, My Baby')).toBeInTheDocument();
    const tiles = screen.getAllByRole('button', { name: /View photo:/i });
    expect(tiles).toHaveLength(21);

    fireEvent.click(screen.getByRole('button', { name: /Your playlist/i }));
    expect(onOpenPlaylist).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Watch your surprise videos/i }));
    expect(onOpenVideos).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Read my promise/i }));
    expect(await screen.findByText(/To Keep Choosing You, Every Season/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Hold this promise in the stars/i }));
    expect(useExperienceStore.getState().promiseCompleted).toBe(true);
  });

  it('opens the rebuilt website-aware AI companion and triggers quick-jump navigation', async () => {
    const onNavigateAct = vi.fn();
    renderWithMotion(<CompanionOrb currentAct="photo-book" onNavigateAct={onNavigateAct} />);

    fireEvent.click(screen.getByRole('button', { name: /Open Bobo's Little Messenger/i }));
    expect(screen.getByText(/Website guide • 3D Photo Album/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Tell me about the videos & promise/i }));
    const jumpBtn = await screen.findByRole('button', { name: /Go to 3D Photo Heart/i });
    fireEvent.click(jumpBtn);

    expect(onNavigateAct).toHaveBeenCalledWith('heart-finale');
  });
});
