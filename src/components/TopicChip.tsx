import '../styles/modal.css';

interface TopicChipProps {
  name: string;
  onRemove(): void;
}

/** A topic pill with a remove button (44px touch target, named for screen readers). */
export function TopicChip({ name, onRemove }: TopicChipProps) {
  return (
    <li className="topic-chip">
      <span className="topic-chip__name">{name}</span>
      <button
        type="button"
        className="topic-chip__remove"
        onClick={onRemove}
        aria-label={`Remove topic ${name}`}
      >
        <span aria-hidden="true">×</span>
      </button>
    </li>
  );
}
