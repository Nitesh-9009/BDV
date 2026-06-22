import { NavLink, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Home from './screens/Home';
import ScriptureList from './screens/ScriptureList';
import ShlokaView from './screens/ShlokaView';
import Memorise from './screens/Memorise';
import Revise from './screens/Revise';
import AddShloka from './screens/AddShloka';
import About from './screens/About';
import Search from './screens/Search';
import Memorised from './screens/Memorised';
import GroupView from './screens/GroupView';
import StudentGroups from './screens/StudentGroups';
import Onboarding from './screens/Onboarding';
import Login from './screens/Login';
import Profile from './screens/Profile';
import Settings from './screens/Settings';
import Streak from './screens/Streak';
import Splash from './components/Splash';
import { useAndroidBack } from './useAndroidBack';
import { HomeLine, LotusLine, SearchLine, UserLine, FlameLine } from './icons';
import { maybeNotifyDue } from './notify';
import { isLoggedIn } from './auth';

function applyTheme() {
  const t = localStorage.getItem('shloka:theme') as 'auto' | 'light' | 'dark' | null;
  document.documentElement.classList.remove('dark', 'light');
  if (t === 'dark') document.documentElement.classList.add('dark');
  else if (t === 'light') document.documentElement.classList.add('light');
}

export default function App() {
  const loc = useLocation();
  useEffect(applyTheme, []);
  useAndroidBack();
  useEffect(() => { maybeNotifyDue(); }, []);

  const onboarded = localStorage.getItem('shloka:onboarded') === '1';
  const isOnboarding = loc.pathname === '/onboarding';
  const isLogin = loc.pathname === '/login';
  const loggedIn = isLoggedIn();
  const showShell = !isOnboarding && !isLogin;

  // Force onboarding on first launch
  if (!onboarded && !isOnboarding) {
    return <Navigate to="/onboarding" replace />;
  }

  // After onboarding, require login before the app is usable.
  if (onboarded && !loggedIn && !isLogin) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app">
      <Splash />

      {showShell && (
        <header className="app-header">
          <NavLink to="/" className="brand">
            <span className="om">ॐ</span>
            <span>Shloka app</span>
          </NavLink>
          <NavLink to="/streak" className="streak-chip" aria-label="Streak">
            <FlameLine size={16} /> <StreakNumber />
          </NavLink>
        </header>
      )}

      <main className={(isOnboarding || isLogin) ? '' : 'app-main'}>
        <Routes>
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/memorised" element={<Memorised />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/streak" element={<Streak />} />
          <Route path="/groups" element={<Navigate to="/students" replace />} />
          <Route path="/groups/:groupId" element={<GroupView />} />
          <Route path="/students" element={<StudentGroups />} />
          <Route path="/s/:scriptureId" element={<ScriptureList />} />
          <Route path="/v/:shlokaId" element={<ShlokaView />} />
          <Route path="/memorise/:shlokaId" element={<Memorise />} />
          <Route path="/revise" element={<Revise />} />
          <Route path="/add" element={<AddShloka />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {showShell && (
        <nav className="tabbar">
          <NavLink to="/" end>
            <span className="tab-ico"><HomeLine size={22} /></span><span>Home</span>
          </NavLink>
          <NavLink to="/search">
            <span className="tab-ico"><SearchLine size={22} /></span><span>Search</span>
          </NavLink>
          <NavLink to="/revise">
            <span className="tab-ico"><LotusLine size={22} /></span><span>Revise</span>
          </NavLink>
          <NavLink to="/streak">
            <span className="tab-ico"><FlameLine size={22} /></span><span>Streak</span>
          </NavLink>
          <NavLink to="/profile">
            <span className="tab-ico"><UserLine size={22} /></span><span>Profile</span>
          </NavLink>
        </nav>
      )}
    </div>
  );
}

function StreakNumber() {
  // tiny helper — recomputed each render
  try {
    const raw = localStorage.getItem('shloka-app:cards:v2');
    if (!raw) return <>0</>;
    const cards = JSON.parse(raw) as Record<string, { successDays?: string[] }>;
    const days = new Set<string>();
    Object.values(cards).forEach((c) => c.successDays?.forEach((d) => days.add(d)));
    const today = new Date();
    let streak = 0;
    for (let i = 0; i < 400; i++) {
      const d = new Date(today); d.setDate(today.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (days.has(key)) streak++;
      else if (i > 0) break;
    }
    return <>{streak}</>;
  } catch { return <>0</>; }
}
