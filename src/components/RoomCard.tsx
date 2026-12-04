import type { Room } from '../utils/covenData';
import { RoomBanner } from './RoomBanner';

export interface RoomCardProps {
  room: Room;
  ghostCount: number;
  joined: boolean;
  /** Countdown such as "18:40". */
  timerLabel: string;
  onEnter(): void;
  onLeave(): void;
}

/** One haunted study room with banner, ghost badge, tags and enter/leave button. */
export function RoomCard({ room, ghostCount, joined, timerLabel, onEnter, onLeave }: RoomCardProps) {
  return (
    <li className={`room-card${joined ? ' room-card--joined' : ''}`}>
      <div className="room-card__banner">
        <RoomBanner scene={room.scene} />
        <span className="room-card__badge">
          <span className="coven-dot" aria-hidden="true" />
          {ghostCount} Ghosts
        </span>
      </div>
      <div className="room-card__body">
        <h3 className="room-card__title">{room.title}</h3>
        <p className="room-card__desc">{room.description}</p>
        <div className="room-card__tags">
          <span className="coven-tag">{room.tags[0]}</span>
          <span className="coven-tag coven-tag--timer">
            {room.tags[1]} {timerLabel}
          </span>
        </div>
        {joined && <p className="room-card__status">In Chamber</p>}
        <button
          type="button"
          className={`coven-btn ${joined ? 'coven-btn--ghost' : 'coven-btn--primary'}`}
          aria-label={`${joined ? 'Leave' : 'Enter'} Chamber: ${room.title}`}
          onClick={joined ? onLeave : onEnter}
        >
          {joined ? 'Leave Chamber' : 'Enter Chamber'}
        </button>
      </div>
    </li>
  );
}

export default RoomCard;
