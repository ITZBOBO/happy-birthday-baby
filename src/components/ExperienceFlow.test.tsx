import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MotionConfig } from 'framer-motion';
import { StageInvitation } from '@/components/stages/StageInvitation';
import { HeartObservatory } from '@/components/destinations/HeartObservatory';
import { BirthdayGarden } from '@/components/destinations/BirthdayGarden';
import { DreamRoom } from '@/components/destinations/DreamRoom';
import { OurTomorrow } from '@/components/destinations/OurTomorrow';
import { DiscoveryJournalModal } from '@/components/shell/DiscoveryJournalModal';
import { useExperienceStore } from '@/store/useExperienceStore';
import { useSceneInteractionStore } from '@/store/useSceneInteractionStore';

function renderWithMotion(ui: ReactNode) {
  return render(<MotionConfig reducedMotion="always">{ui}</MotionConfig>);
}

function mockBrowserApis() {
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
}

describe('Interactive Birthday Experience Flows', () => {
  beforeEach(() => {
    mockBrowserApis();
    useExperienceStore.getState().resetProgress();
    useSceneInteractionStore.getState().resetDestinationSelections();
    useSceneInteractionStore.getState().relightAllCandles();
    useSceneInteractionStore.getState().setTomorrowStep(0);
  });

  it('renders Stage 1 Invitation with Ayomi Kemisola and triggers begin on CTA click', async () => {
    const onBegin = vi.fn();
    const onResume = vi.fn();

    renderWithMotion(
      <StageInvitation
        canResumeUniverse={true}
        onBegin={onBegin}
        onResumeUniverse={onResume}
      />
    );

    expect(screen.getByText('A little world, made for you.')).toBeInTheDocument();
    expect(screen.getByText('Ayomi Kemisola')).toBeInTheDocument();
    expect(
      screen.getByText('I made something for you. Take your time exploring it.')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Return to your universe/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Open your surprise/i }));
    await waitFor(() => expect(onBegin).toHaveBeenCalledTimes(1));
  });

  it('illuminates stars in Heart Observatory and unlocks the 3-star milestone', () => {
    renderWithMotion(<HeartObservatory onClose={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: /Star: First Spark/i }));
    expect(screen.getByText(/ordinary days into places/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Star: Gentle Strength/i }));
    fireEvent.click(screen.getByRole('button', { name: /Star: Your Laughter/i }));

    expect(useExperienceStore.getState().litStars).toHaveLength(3);
    expect(useExperienceStore.getState().activeToast?.title).toBe('Starlight Unlocked');
  });

  it('blows out candles in Birthday Garden and reveals the hidden Moonflower after 3 taps', async () => {
    renderWithMotion(<BirthdayGarden onClose={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: /Make a wish & blow out candles/i }));
    expect(await screen.findByText(/Happy Birthday, Ayomi Kemisola/i)).toBeInTheDocument();
    expect(useExperienceStore.getState().cakeWishMade).toBe(true);

    const flowerBtn = screen.getByRole('button', { name: /Glowing midnight moonflower/i });
    fireEvent.click(flowerBtn);
    fireEvent.click(flowerBtn);
    fireEvent.click(flowerBtn);

    expect(useExperienceStore.getState().discoveredSecrets).toContain('secret-moonflower');
    expect(await screen.findByText(/The Moonflower Awakens/i)).toBeInTheDocument();
  });

  it('unlocks the riddle-sealed envelope in Dream Room and discovers the Keepsake Jar secret', async () => {
    renderWithMotion(<DreamRoom onClose={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: /Sealed with a Little Clue/i }));
    const input = await screen.findByPlaceholderText(/Type your answer/i);
    fireEvent.change(input, { target: { value: 'Ayomi' } });
    fireEvent.click(screen.getByRole('button', { name: /Unlock Surprise/i }));

    expect(useExperienceStore.getState().unlockedPuzzles).toContain('puzzle-dream-letter');
    expect(await screen.findByText(/My Favourite Discovery,/i)).toBeInTheDocument();

    const jar = screen.getByRole('button', { name: /Starlight Keepsake Jar/i });
    fireEvent.click(jar);
    fireEvent.click(jar);
    fireEvent.click(jar);
    expect(useExperienceStore.getState().discoveredSecrets).toContain('secret-keepsake-jar');
  });

  it('walks the Our Tomorrow pathway into the Final Promise climax and records progress in the journal', async () => {
    renderWithMotion(<OurTomorrow onClose={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: /Take the next step/i }));
    expect(await screen.findByText(/how deeply you are appreciated/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Take the next step/i }));
    const gatherBtn = await screen.findByRole('button', { name: /Gather the stars/i });
    fireEvent.click(gatherBtn);

    expect(await screen.findByText(/To Keep Choosing You, Every Season/i)).toBeInTheDocument();

    const holdBtn = await screen.findByRole('button', { name: /Hold this promise in the stars/i });
    fireEvent.click(holdBtn);
    expect(useExperienceStore.getState().promiseCompleted).toBe(true);
    expect(await screen.findByText(/Held softly in starlight/i)).toBeInTheDocument();

    renderWithMotion(<DiscoveryJournalModal onClose={vi.fn()} />);
    expect(screen.getByText(/Starlight Discovery Journal/i)).toBeInTheDocument();
  });
});
