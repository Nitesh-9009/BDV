import { NavLink, Route, Routes, Navigate } from 'react-router-dom';
import Home from './screens/Home';
import ScriptureList from './screens/ScriptureList';
import ShlokaView from './screens/ShlokaView';
import Memorise from './screens/Memorise';
import Revise from './screens/Revise';
import AddShloka from './screens/AddShloka';
import About from './screens/About';
import Search from './screens/Search';
import Memorised from './screens/Memorised';
import GroupsHome from './screens/GroupsHome';
import GroupView from './screens/GroupView';
import { GroupsIcon, LibraryIcon, LotusMini, MoreIcon, SearchIcon } from './icons';

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <NavLink to="/" className="brand">
          <span className="om">ॐ</span>
          <span><span className="brand-accent">Shloka</span></span>
        </NavLink>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/memorised" element={<Memorised />} />
          <Route path="/groups" element={<GroupsHome />} />
          <Route path="/groups/:groupId" element={<GroupView />} />
          <Route path="/s/:scriptureId" element={<ScriptureList />} />
          <Route path="/v/:shlokaId" element={<ShlokaView />} />
          <Route path="/memorise/:shlokaId" element={<Memorise />} />
          <Route path="/revise" element={<Revise />} />
          <Route path="/add" element={<AddShloka />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <nav className="tabbar">
        <NavLink to="/" end>     <span className="tab-ico"><LibraryIcon size={22} /></span><span>Library</span></NavLink>
        <NavLink to="/search">   <span className="tab-ico"><SearchIcon size={22} /></span><span>Search</span></NavLink>
        <NavLink to="/revise">   <span className="tab-ico"><LotusMini size={22} /></span><span>Revise</span></NavLink>
        <NavLink to="/groups">   <span className="tab-ico"><GroupsIcon size={22} /></span><span>Groups</span></NavLink>
        <NavLink to="/about">    <span className="tab-ico"><MoreIcon size={22} /></span><span>More</span></NavLink>
      </nav>
    </div>
  );
}
