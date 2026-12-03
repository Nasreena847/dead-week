import type { Subject, Topic } from '../types';

/** First topic not yet studied, or null when all are studied (or none exist). */
export function nextUnstudiedTopic(subject: Subject): Topic | null {
  return subject.topics.find((t) => !t.studied) ?? null;
}

/** Studied/total counts plus a 0–1 fraction (0 when there are no topics). */
export function topicProgress(subject: Subject): {
  studied: number;
  total: number;
  fraction: number;
} {
  const total = subject.topics.length;
  const studied = subject.topics.filter((t) => t.studied).length;
  return { studied, total, fraction: total === 0 ? 0 : studied / total };
}
