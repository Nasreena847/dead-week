import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { TopicList } from './TopicList';

describe('TopicList', () => {
  afterEach(cleanup);

  it('shows the empty state message and no list when there are no topics', () => {
    const { container } = render(<TopicList topics={[]} onToggle={vi.fn()} onRemove={vi.fn()} />);
    expect(container.querySelector('.topic-list-empty')?.textContent).toBe(
      'No topics yet... the dead have nothing to say.',
    );
    expect(container.querySelector('ul')).toBeNull();
  });

  it('renders a list instead of the empty state when topics exist', () => {
    const { container } = render(
      <TopicList
        topics={[{ id: 't1', name: 'Limits', studied: false }]}
        onToggle={vi.fn()}
        onRemove={vi.fn()}
      />,
    );
    expect(container.querySelector('.topic-list-empty')).toBeNull();
    expect(container.querySelectorAll('li')).toHaveLength(1);
  });
});
