import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { useProgressStore, ALL_LAB_SLUGS } from '@/store/progress-store';
import { HintSystem } from '@/components/labs/hint-system';
import { QuizEngine } from '@/components/labs/quiz-engine';
import { Lab01View } from '@/labs/lab-01/lab-01-view';
import { LAB_MAP } from '@/labs';

describe('Zustand progress store (XP, dedup, badges, reset)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useProgressStore.getState().resetAllProgress();
  });

  it('awards 100 XP once and prevents duplicate XP on replay', () => {
    const store = useProgressStore.getState();
    const first = store.completeLabQuiz('lab-01', 'Who Can Read My Secret?', 3, 3, 100);
    expect(first.newlyCompleted).toBe(true);
    expect(first.xpAdded).toBe(100);
    expect(first.newlyUnlocked).toContain('first-step');
    expect(first.newlyUnlocked).toContain('privacy-protector');

    // Replay must NOT double-award XP
    const second = useProgressStore.getState().completeLabQuiz('lab-01', 'Who Can Read My Secret?', 3, 3, 100);
    expect(second.newlyCompleted).toBe(false);
    expect(second.xpAdded).toBe(0);
    expect(useProgressStore.getState().totalXp).toBe(100);

    // Resetting a single lab must NEVER lose earned XP
    useProgressStore.getState().resetSingleLab('lab-01');
    expect(useProgressStore.getState().totalXp).toBe(100);
  });

  it('unlocks all 10 badges when all 8 labs + passing assessment finish', () => {
    const store = useProgressStore.getState();
    for (const slug of ALL_LAB_SLUGS) {
      store.completeLabQuiz(slug, slug, 3, 3, 100);
    }
    expect(useProgressStore.getState().totalXp).toBe(800);
    expect(useProgressStore.getState().unlockedAchievements).toContain('cia-triad-master');
    expect(useProgressStore.getState().unlockedAchievements).toContain('risk-detective');

    useProgressStore.getState().recordAssessmentAttempt({
      id: 'att-1',
      completionId: 'CFL-2026-TEST-1234',
      completedAt: new Date().toISOString(),
      mode: 'timed',
      totalScore: 85,
      maxScore: 100,
      passed: true,
      durationSeconds: 300,
      breakdown: [],
    });
    expect(useProgressStore.getState().unlockedAchievements).toHaveLength(10);
  });

  it('persists progress into localStorage', () => {
    useProgressStore.getState().completeLabQuiz('lab-02', 'Integrity', 3, 3, 100);
    const raw = window.localStorage.getItem('cyber-foundations-progress-v1');
    expect(raw).toBeTruthy();
    expect(raw).toContain('"totalXp":100');
  });
});

describe('Interactive UI components', () => {
  it('HintSystem toggles Hint, Explain This, and Show Me How', () => {
    let hints = 0;
    render(
      <HintSystem
        hintText="Look at the sticky note."
        explainText="Passwords should never sit in plain sight."
        showMeHowText="Click the yellow note."
        onHintUsed={() => {
          hints += 1;
        }}
      />
    );
    fireEvent.click(screen.getByText('Show Hint'));
    expect(screen.getByText('Look at the sticky note.')).toBeInTheDocument();
    expect(hints).toBe(1);
    fireEvent.click(screen.getByText('Explain This'));
    expect(screen.getByText('Passwords should never sit in plain sight.')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Show Me How'));
    expect(screen.getByText('Click the yellow note.')).toBeInTheDocument();
  });

  it('QuizEngine allows retrying incorrect answers', () => {
    let passed = false;
    render(
      <QuizEngine
        questions={[
          {
            id: 'q1',
            question: 'Which is confidential?',
            options: [
              { id: 'a', label: 'Public poster' },
              { id: 'b', label: 'Private salary file' },
            ],
            correctOptionId: 'b',
            explanation: 'Salaries should stay private.',
          },
        ]}
        onPassed={() => {
          passed = true;
        }}
      />
    );
    fireEvent.click(screen.getByText('Public poster'));
    fireEvent.click(screen.getByText('Check Quiz Answers'));
    expect(passed).toBe(false);
    fireEvent.click(screen.getByText('Try Again'));
    fireEvent.click(screen.getByText('Private salary file'));
    fireEvent.click(screen.getByText('Check Quiz Answers'));
    expect(passed).toBe(true);
  });

  it('Lab 01 GUI and Terminal stay live-synced', () => {
    render(<Lab01View lab={LAB_MAP['lab-01']} />);
    fireEvent.click(screen.getByRole('tab', { name: /Terminal Mode/i }));
    const input = screen.getByPlaceholderText(/type a command/i);
    fireEvent.change(input, { target: { value: 'chmod 600 secret.txt' } });
    fireEvent.submit(input.closest('form')!);
    expect(screen.getByTestId('terminal-output').textContent).toContain('-rw-------');

    fireEvent.click(screen.getByRole('tab', { name: /Visual Mode/i }));
    expect(screen.getAllByText(/Private/i).length).toBeGreaterThan(0);
  });
});
