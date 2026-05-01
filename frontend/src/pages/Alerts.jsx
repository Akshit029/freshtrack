import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle, Info } from 'lucide-react';

const API_BASE = 'http://localhost:8001';

function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const res = await axios.get(`${API_BASE}/get-alerts`);
        setAlerts(res.data);
      } catch (error) {
        console.error('Failed to fetch alerts:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAlerts();
  }, []);

  if (loading) return <div className="text-center py-12 text-lg text-gray-600">Loading alerts...</div>;

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-3xl font-bold text-oliveGreen mb-8">Expiry Alerts</h2>
      
      {alerts.length === 0 ? (
        <div className="bg-green-50 text-green-700 p-6 rounded-xl flex items-center shadow-sm">
          <Info className="mr-4 w-6 h-6" />
          <p className="text-lg font-medium">All good! You have no items expiring soon.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert, idx) => (
            <div 
              key={idx} 
              className={`p-6 rounded-xl shadow-sm flex items-center justify-between border-l-4 ${
                alert.alert_type === 'red' ? 'bg-red-50 border-red-500' : 'bg-yellow-50 border-yellow-500'
              }`}
            >
              <div className="flex items-center">
                <AlertTriangle className={`w-8 h-8 mr-4 ${alert.alert_type === 'red' ? 'text-red-500' : 'text-yellow-500'}`} />
                <div>
                  <h3 className="font-bold text-lg capitalize">{alert.item_name}</h3>
                  <p className={alert.alert_type === 'red' ? 'text-red-700' : 'text-yellow-700'}>
                    Expires in {alert.days_remaining} day{alert.days_remaining !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Alerts;
