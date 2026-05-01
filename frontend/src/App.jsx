import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Inventory from './pages/Inventory';
import Recipes from './pages/Recipes';
import Alerts from './pages/Alerts';
import { Camera, List, ChefHat, Bell } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-warmBeige">
      <nav className="bg-creamWhite shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <span className="text-2xl font-bold text-oliveGreen">FreshTrack 🥗</span>
            </div>
            <div className="flex space-x-8">
              <Link to="/" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-700 hover:text-terracotta transition-colors duration-200">
                <Camera className="w-4 h-4 mr-2" /> Upload
              </Link>
              <Link to="/inventory" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-700 hover:text-terracotta transition-colors duration-200">
                <List className="w-4 h-4 mr-2" /> Inventory
              </Link>
              <Link to="/alerts" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-700 hover:text-terracotta transition-colors duration-200">
                <Bell className="w-4 h-4 mr-2" /> Alerts
              </Link>
              <Link to="/recipes" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-700 hover:text-terracotta transition-colors duration-200">
                <ChefHat className="w-4 h-4 mr-2" /> Recipes
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/recipes" element={<Recipes />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
