import { useState } from 'react';
import { Icon } from './components/Icon';
import { Logo, PoweredBy } from './components/Logo';
import { APP_NAME } from './config';
import { StoryPlayer } from './components/StoryPlayer';
import { TabBar } from './components/TabBar';
import { storyById } from './content/mango-stories';
import { go, useRoute } from './lib/route';
import { markSeen, readSeen } from './lib/seen';
import { About } from './screens/About';
import { Classroom } from './screens/Classroom';
import { Home } from './screens/Home';
import { setClassroom, useClassroom } from './lib/classroom';
import { Notes } from './screens/Notes';
import { Result } from './screens/Result';
import { Saved } from './screens/Saved';
import { Search } from './screens/Search';
import { Stories } from './screens/Stories';

export function App() {
  const route = useRoute();
  const classroom = useClassroom();
  const [seen, setSeen] = useState(readSeen);
  const story = route.story ? storyById(route.story) : undefined;
  const closeStory = () => { if (story) setSeen(markSeen(story.id)); history.length > 1 ? history.back() : go('home'); };

  return (
    <div className="app">
      <button className="skip" onClick={() => document.querySelector<HTMLElement>('main')?.focus()}>Skip to content</button>
      {/* On a phone this is the bottom tab bar; on a laptop, a sidebar with the logo. */}
      <aside className="side">
        <a className="side-brand" href="#/home" aria-label={`${APP_NAME} home`}><Logo size={30} /></a>
        <TabBar current={route.tab} />
        <div className="side-foot">
          <a href="#/notes">Data notes</a>
          <PoweredBy />
        </div>
      </aside>
      <div className={`phone${classroom ? ' class-mode' : ''}`}>
      {classroom && !route.classroom && (
        <div className="class-banner">
          <span><Icon name="cap" size={18} />Classroom mode</span>
          <button className="link-btn" onClick={() => setClassroom(false)}>Turn off</button>
        </div>
      )}
      {route.result && <Result key={route.result.toString()} params={route.result} />}
      {route.about && <About key={route.about.toString()} params={route.about} />}
      {route.classroom && <Classroom />}
      {route.notes && <Notes />}
      {!route.result && !route.about && !route.notes && !route.classroom && route.tab === 'home' && <Home seen={seen} />}
      {route.tab === 'search' && <Search />}
      {route.tab === 'stories' && <Stories seen={seen} />}
      {route.tab === 'saved' && <Saved />}
      {story && (
        <StoryPlayer
          key={story.id}
          story={story}
          onClose={closeStory}
          onAction={() => { setSeen(markSeen(story.id)); go(story.action.to); }}
        />
      )}
      </div>
    </div>
  );
}
