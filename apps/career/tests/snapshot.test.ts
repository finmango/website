import { describe, expect, it } from 'vitest';
import { level, snapshot, type JobFile, type TaskEntry } from '../src/lib/snapshot';

const job = (tasks: TaskEntry[]): JobFile => ({ soc: '00-0000', title: 'Test', about: '', education: null, zone: null, tasks, related: [] });
const t = (ai: boolean, tag: TaskEntry[3] = null): TaskEntry => ['task', true, ai, tag];

describe('AI snapshot', () => {
  it('counts X of Y tasks', () => {
    const s = snapshot(job([t(true, 'assist'), t(true, 'assist'), t(false), t(false), t(false)]));
    expect([s.x, s.y]).toEqual([2, 5]);
    expect(s.summary).toMatch(/^AI is already used for 2 of 5 tasks in this job, more than most jobs\./);
    expect(s.summary).toMatch(/help them do the work/);
  });
  it('uses the cutoffs in config: under 5% low, 20% and up high', () => {
    expect(level(0.049)).toBe('low');
    expect(level(0.05)).toBe('medium');
    expect(level(0.199)).toBe('medium');
    expect(level(0.2)).toBe('high');
  });
  it('says when people hand the whole task to AI', () => {
    expect(snapshot(job([t(true, 'auto'), t(true, 'auto'), ...Array(8).fill(t(false))])).summary).toMatch(/hand the whole task to AI/);
  });
  it('does not claim a lean from a single tagged task', () => {
    expect(snapshot(job([t(true, 'auto'), t(true, null), ...Array(18).fill(t(false))])).summary).toMatch(/AI handles parts of the work, and people do the rest\.$/);
  });
  it('handles no AI use and no task list without dividing by zero', () => {
    expect(snapshot(job([t(false), t(false)])).summary).toMatch(/^We found little AI use in this job's 2 tasks/);
    const none = snapshot(job([]));
    expect(none.level).toBeNull();
    expect(none.summary).toMatch(/do not have a task list/);
  });
  it('keeps every summary to two sentences', () => {
    for (const s of [snapshot(job([t(true, 'assist'), t(false)])), snapshot(job([t(false)])), snapshot(job([t(true, null), t(true, 'auto')]))]) {
      expect(s.summary.split(/(?<=\.)\s/)).toHaveLength(2);
    }
  });
});
