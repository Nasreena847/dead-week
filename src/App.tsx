import './styles/global.css';
import './styles/graveyard.css';
import './styles/tombstone.css';
import './styles/wisp.css';
import './App.css';
import { useSubjects } from './hooks/useSubjects';
import { AddSubjectForm } from './components/AddSubjectForm';
import { Graveyard } from './components/Graveyard';
import { AtmosphereLayer } from './components/AtmosphereLayer';
import { AppHeader } from './components/AppHeader';
import { Wisp } from './components/Wisp';

export default function App() {
  const {
    subjects,
    storageError,
    addSubject,
    deleteSubject,
    addTopic,
    removeTopic,
    toggleTopic,
  } = useSubjects();

  return (
    <div className="app">
      <AtmosphereLayer />
      {storageError && (
        <div className="storage-error-banner" role="alert">
          {storageError}
        </div>
      )}
      <AppHeader />
      <main className="app-main">
        <div className="app-content">
          <AddSubjectForm onAdd={addSubject} />
          <Graveyard
            subjects={subjects}
            onDelete={deleteSubject}
            onAddTopic={addTopic}
            onRemoveTopic={removeTopic}
            onToggleTopic={toggleTopic}
          />
        </div>
      </main>
      <Wisp subjects={subjects} />
    </div>
  );
}
