import { useApp } from '../state/AppContext';
import { ClassTab } from './class/ClassTab';
import { Home } from './Home';
import { Me } from './Me';
import { Practice } from './practice/Practice';
import { ProgressScreen } from './Progress';
import { TopicScreen } from './Topic';
import { Welcome } from './Welcome';

// Shows the screen for the current route.
export function App() {
  const { route } = useApp();
  switch (route.s) {
    case 'welcome': return <Welcome />;
    case 'menu': return <Home />;
    case 'topic': return <TopicScreen id={route.id} />;
    case 'progress': return <ProgressScreen />;
    case 'class': return <ClassTab />;
    case 'me': return <Me />;
    case 'quiz': return <Practice key={route.id + (route.resume ? ':r' : '')} id={route.id} resume={route.resume} />;
  }
}
