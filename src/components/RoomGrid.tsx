import type { Room, RoomId } from '../utils/covenData';
import { RoomCard } from './RoomCard';
import '../styles/covenPage.css';
import '../styles/covenRooms.css';

export interface RoomGridProps {
  rooms: readonly Room[];
  joinedRoom: RoomId | null;
  /** Ghost count per room, already including the joined player. */
  counts: Record<RoomId, number>;
  /** Formatted countdown per room. */
  timers: Record<RoomId, string>;
  onEnter(id: RoomId): void;
  onLeave(): void;
}

/** Section 01: the grid of haunted study rooms. */
export function RoomGrid({ rooms, joinedRoom, counts, timers, onEnter, onLeave }: RoomGridProps) {
  return (
    <section className="coven-section" aria-labelledby="coven-rooms-title">
      <header className="coven-section__head">
        <div>
          <p className="coven-eyebrow">01 / LIVE SÉANCE CHAMBERS</p>
          <h2 id="coven-rooms-title" className="coven-section__title">
            Haunted Study Rooms
          </h2>
        </div>
        <p className="coven-section__hint">4 Active Chambers • Auto-synced</p>
      </header>
      <ul className="coven-rooms">
        {rooms.map((room) => (
          <RoomCard
            key={room.id}
            room={room}
            ghostCount={counts[room.id]}
            joined={joinedRoom === room.id}
            timerLabel={timers[room.id]}
            onEnter={() => onEnter(room.id)}
            onLeave={onLeave}
          />
        ))}
      </ul>
    </section>
  );
}

export default RoomGrid;
