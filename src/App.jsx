import { Routes, Route, NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Dumbbell,
  Scale,
  Target,
  SmilePlus,
} from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Nutrition from './pages/Nutrition';
import Exercise from './pages/Exercise';
import Weight from './pages/Weight';
import GoalsAndFeelings from './pages/GoalsAndFeelings';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/nutrition', icon: UtensilsCrossed, label: 'Nutrition' },
  { to: '/exercise', icon: Dumbbell, label: 'Exercise' },
  { to: '/weight', icon: Scale, label: 'Weight' },
  { to: '/goals', icon: Target, label: 'Goals & Feelings' },
];

export default function App() {
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          Nutri<span>Track</span>
        </div>
        <nav>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={to === '/'}>
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/nutrition" element={<Nutrition />} />
          <Route path="/exercise" element={<Exercise />} />
          <Route path="/weight" element={<Weight />} />
          <Route path="/goals" element={<GoalsAndFeelings />} />
        </Routes>
      </main>
    </div>
  );
}
