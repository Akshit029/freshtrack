import React from 'react';
import { Trash2, ThumbsUp, ThumbsDown } from 'lucide-react';

const EMOJI_MAP = {
  'apple': '🍎', 'banana': '🍌', 'orange': '🍊', 'carrot': '🥕', 
  'broccoli': '🥦', 'pizza': '🍕', 'sandwich': '🥪', 'hot dog': '🌭', 
  'cake': '🍰', 'donut': '🍩', 'bread': '🍞', 'milk': '🥛', 'eggs': '🥚'
};

function FoodCard({ item, onRemove, onFeedback }) {
  // Calculate days remaining
  const expiryDate = new Date(item.expiry_date);
  const now = new Date();
  const diffTime = Math.max(0, expiryDate - now);
  const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  let statusColor = 'bg-green-100 text-green-800 border-green-200';
  let badgeText = 'Fresh';
  
  if (daysRemaining <= 2) {
    statusColor = 'bg-red-100 text-red-800 border-red-200';
    badgeText = 'Expiring Soon';
  } else if (daysRemaining <= 5) {
    statusColor = 'bg-yellow-100 text-yellow-800 border-yellow-200';
    badgeText = 'Use Soon';
  }

  const emoji = EMOJI_MAP[item.item_name.toLowerCase()] || '🥘';

  return (
    <div className="bg-creamWhite rounded-2xl shadow-md hover:shadow-lg transition-shadow border border-warmBeige overflow-hidden flex flex-col">
      <div className="p-6 flex-grow">
        <div className="flex justify-between items-start mb-4">
          <div className="text-4xl">{emoji}</div>
          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${statusColor}`}>
            {badgeText}
          </span>
        </div>
        
        <h3 className="text-xl font-bold text-gray-800 capitalize mb-1">{item.item_name}</h3>
        <p className="text-sm text-gray-500 mb-4">Added: {new Date(item.date_added).toLocaleDateString()}</p>
        
        <div className="bg-warmBeige rounded-lg p-3 text-center">
          <p className="text-sm text-gray-600 font-medium">Expires in</p>
          <p className="text-2xl font-bold text-oliveGreen">{daysRemaining} <span className="text-sm font-normal">days</span></p>
        </div>
      </div>
      
      <div className="bg-gray-50 border-t border-gray-100 p-4 flex justify-between items-center">
        <div className="flex space-x-2">
          <button 
            onClick={() => onFeedback(item.id, 1)}
            title="Still Fresh"
            className="p-2 text-green-600 hover:bg-green-100 rounded-full transition-colors"
          >
            <ThumbsUp className="w-5 h-5" />
          </button>
          <button 
            onClick={() => onFeedback(item.id, -1)}
            title="Expired Early"
            className="p-2 text-red-600 hover:bg-red-100 rounded-full transition-colors"
          >
            <ThumbsDown className="w-5 h-5" />
          </button>
        </div>
        <button 
          onClick={() => onRemove(item.id)}
          className="flex items-center text-sm font-medium text-gray-500 hover:text-red-500 transition-colors"
        >
          <Trash2 className="w-4 h-4 mr-1" /> Remove
        </button>
      </div>
    </div>
  );
}

export default FoodCard;
