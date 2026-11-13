import type { Topic } from '../types';
import { TopicItem } from './TopicItem';

interface TopicListProps {
  topics: Topic[];
  onToggle(id: string): void;
  onRemove(id: string): void;
}

export function TopicList({ topics, onToggle, onRemove }: TopicListProps) {
  if (topics.length === 0) {
    return <p className="topic-list-empty">No topics yet... the dead have nothing to say.</p>;
  }

  return (
    <ul className="topic-list">
      {topics.map((topic) => (
        <TopicItem
          key={topic.id}
          topic={topic}
          onToggle={() => onToggle(topic.id)}
          onRemove={() => onRemove(topic.id)}
        />
      ))}
    </ul>
  );
}
