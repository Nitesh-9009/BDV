import { NavLink, Route, Routes, Navigate } from 'react-router-dom';
import Home from './screens/Home';
import ScriptureList from './screens/ScriptureList';
import ShlokaView from './screens/ShlokaView';
import Memorise from './screens/Memorise';
import Revise from './screens/Revise';
import About from './screens/About';

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <NavLink to="/" className="brand">
          <span className="om">ॐ</span> Shloka
        </NavLink>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/s/:scriptureId" element={<ScriptureList />} />
          <Route path="/v/:shlokaId" element={<ShlokaView />} />
          <Route path="/memorise/:shlokaId" element={<Memorise />} />
          <Route path="/revise" element={<Revise />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <nav className="tabbar">
        <NavLink to="/" end>📚<span>Library</span></NavLink>
        <NavLink to="/revise">🪷<span>Revise</span></NavLink>
        <NavLink to="/about">ℹ️<span>About</span></NavLink>
      </nav>
    </div>
  );
}
