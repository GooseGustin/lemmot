import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ContentProvider } from '@/content/ContentProvider';
import { sampleContent } from '@/content/sample';
import type { ExerciseItem } from '@/content/types';
import type { Answer } from '@/lib/exercises';
import { LessonRoute } from './LessonPlayer';
import { MatchPairs } from './exercises';

// jsdom has no Web Audio; the player only needs play/stop to be callable.
vi.mock('@/lib/audio', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/audio')>()),
  play: vi.fn<typeof import('@/lib/audio').play>(),
  stop: vi.fn<typeof import('@/lib/audio').stop>()
}));

// Always use bundled sample content, even if .env.local has Supabase keys.
vi.mock('@/content/repo', async (importOriginal) => {
  const mod = await importOriginal<typeof import('@/content/repo')>();
  return { ...mod, contentSource: mod.localSource };
});

const lesson = sampleContent.lessons.find((l) => l.id === 'u1l1')!;
const first = lesson.items[0] as Extract<ExerciseItem, { type: 'choose' }>;
const gloss = (id: string) => sampleContent.lexicon.find((e) => e.id === id)!.gloss[0];

function renderLesson(id = lesson.id) {
  return render(
    <MemoryRouter initialEntries={[`/lesson/${id}`]}>
      <ContentProvider>
        <Routes>
          <Route path="/lesson/:id" element={<LessonRoute />} />
          <Route path="/" element={<p>Today screen</p>} />
        </Routes>
      </ContentProvider>
    </MemoryRouter>
  );
}

describe('lesson player', () => {
  it('starts on a listen-and-choose item (fixture check)', () => {
    expect(first.type).toBe('choose');
    expect(lesson.items.length).toBeGreaterThan(1);
  });

  it('keeps Check disabled until the learner answers', async () => {
    renderLesson();
    expect(await screen.findByText(`${lesson.title} · 1 of ${lesson.items.length}`)).toBeTruthy();
    const check = screen.getByRole('button', { name: 'Check' });
    expect((check as HTMLButtonElement).disabled).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: first.options[first.correct] }));
    expect((check as HTMLButtonElement).disabled).toBe(false);
  });

  it('praises a right answer in words, not colour alone, then moves on', async () => {
    renderLesson();
    fireEvent.click(await screen.findByRole('button', { name: first.options[first.correct] }));
    fireEvent.click(screen.getByRole('button', { name: 'Check' }));

    const feedback = screen.getByRole('status');
    expect(within(feedback).getByText('You heard that right.')).toBeTruthy();
    const picked = screen.getByRole('button', { name: first.options[first.correct] });
    expect(picked.getAttribute('data-state')).toBe('right');
    expect((picked as HTMLButtonElement).disabled).toBe(true);

    fireEvent.click(within(feedback).getByRole('button', { name: 'Continue' }));
    expect(screen.getByText(`${lesson.title} · 2 of ${lesson.items.length}`)).toBeTruthy();
  });

  it('answers a wrong choice gently and shows the right one', async () => {
    renderLesson();
    const wrongIndex = first.correct === 0 ? 1 : 0;
    fireEvent.click(await screen.findByRole('button', { name: first.options[wrongIndex] }));
    fireEvent.click(screen.getByRole('button', { name: 'Check' }));

    const feedback = screen.getByRole('status');
    expect(within(feedback).getByText("Almost. Here's how it sounds.")).toBeTruthy();
    expect(within(feedback).getByRole('button', { name: 'Play the correct answer' })).toBeTruthy();
    expect(screen.getByRole('button', { name: first.options[wrongIndex] }).getAttribute('data-state')).toBe('wrong');
    expect(screen.getByRole('button', { name: first.options[first.correct] }).getAttribute('data-state')).toBe('right');
  });

  it('lets the learner skip without checking', async () => {
    renderLesson();
    fireEvent.click(await screen.findByRole('button', { name: 'Skip' }));
    expect(screen.getByText(`${lesson.title} · 2 of ${lesson.items.length}`)).toBeTruthy();
  });

  it('shows a calm not-ready state for a lesson with no items', async () => {
    renderLesson('no-such-lesson');
    expect(await screen.findByText(/isn’t ready yet/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Back to Today' }));
    expect(screen.getByText('Today screen')).toBeTruthy();
  });
});

describe('match pairs', () => {
  const item = lesson.items.find((i) => i.type === 'match') as Extract<ExerciseItem, { type: 'match' }>;

  function renderMatch(onAnswer = vi.fn<(a: Answer | null) => void>()) {
    render(
      <ContentProvider>
        <MatchPairs item={item} onAnswer={onAnswer} checked={false} />
      </ContentProvider>
    );
    return onAnswer;
  }

  it('reports a full answer only once every pair is matched', async () => {
    const onAnswer = renderMatch();
    await screen.findByText(`0 of ${item.pairs.length}`);

    item.pairs.forEach((p, i) => {
      fireEvent.click(screen.getByRole('button', { name: `Berom word ${i + 1}, plays audio` }));
      fireEvent.click(screen.getByRole('button', { name: gloss(p.entryId) }));
    });

    expect(screen.getByText(`${item.pairs.length} of ${item.pairs.length}`)).toBeTruthy();
    const pairs = Object.fromEntries(item.pairs.map((p) => [p.entryId, p.entryId]));
    expect(onAnswer).toHaveBeenLastCalledWith({ type: 'match', pairs });
    expect(onAnswer.mock.calls.slice(0, -1).every(([a]) => a === null)).toBe(true);
  });

  it('does not count a mismatched pair', async () => {
    const onAnswer = renderMatch();
    await screen.findByText(`0 of ${item.pairs.length}`);
    fireEvent.click(screen.getByRole('button', { name: 'Berom word 1, plays audio' }));
    fireEvent.click(screen.getByRole('button', { name: gloss(item.pairs[1].entryId) }));

    expect(screen.getByText(`0 of ${item.pairs.length}`)).toBeTruthy();
    expect(onAnswer).not.toHaveBeenCalled();
  });
});
