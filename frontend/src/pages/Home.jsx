import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { UploadCloud, CheckCircle, Camera, Image as ImageIcon, Video, Square } from 'lucide-react';

const API_BASE = 'http://localhost:8001';
const WS_BASE = 'ws://localhost:8001';

function Home() {
  const [mode, setMode] = useState('upload'); // 'upload' or 'camera'
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [added, setAdded] = useState(false);

  // Camera state
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const wsRef = useRef(null);
  const intervalRef = useRef(null);

  const stopCamera = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
      setResult(null);
      setAdded(false);

      wsRef.current = new WebSocket(`${WS_BASE}/ws/track`);
      
      wsRef.current.onopen = () => {
        intervalRef.current = setInterval(() => {
          if (videoRef.current && canvasRef.current && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            if (video.videoWidth === 0 || video.videoHeight === 0) return;
            
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const base64Data = canvas.toDataURL('image/jpeg', 0.8);
            wsRef.current.send(base64Data);
          }
        }, 1000);
      };

      wsRef.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.annotated_image && data.detected_items) {
          setResult(data);
          setAdded(false);
        }
      };
      
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access the camera.");
    }
  };

  const handleModeSwitch = (newMode) => {
    setMode(newMode);
    setResult(null);
    setAdded(false);
    if (newMode === 'upload') {
      stopCamera();
    } else {
      setFile(null);
      setPreview(null);
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setResult(null);
      setAdded(false);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post(`${API_BASE}/upload-image`, formData);
      setResult(res.data);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to process image.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToInventory = async () => {
    if (!result || !result.detected_items || result.detected_items.length === 0) return;
    
    const payload = result.detected_items.map(item => ({
      item_name: item.item_name,
      quantity: 1,
      storage_type: 'fridge',
      confidence: item.confidence
    }));

    try {
      await axios.post(`${API_BASE}/add-to-inventory`, payload);
      setAdded(true);
      if (mode === 'camera') {
        stopCamera();
      }
    } catch (error) {
      console.error('Add failed:', error);
      alert('Failed to add to inventory.');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="bg-creamWhite p-8 rounded-2xl shadow-lg w-full max-w-2xl text-center">
        <h2 className="text-3xl font-bold text-oliveGreen mb-6">Scan Your Food</h2>
        
        {/* Mode Toggle */}
        <div className="flex justify-center mb-6 space-x-4">
          <button 
            onClick={() => handleModeSwitch('upload')} 
            className={`flex items-center px-6 py-2 rounded-full font-medium transition-colors ${mode === 'upload' ? 'bg-oliveGreen text-white shadow-md' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
          >
            <ImageIcon className="w-5 h-5 mr-2" /> Upload
          </button>
          <button 
            onClick={() => handleModeSwitch('camera')} 
            className={`flex items-center px-6 py-2 rounded-full font-medium transition-colors ${mode === 'camera' ? 'bg-oliveGreen text-white shadow-md' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
          >
            <Video className="w-5 h-5 mr-2" /> Live Camera
          </button>
        </div>

        {mode === 'upload' ? (
          <>
            <div className="mb-8 border-2 border-dashed border-gray-300 rounded-xl p-8 hover:bg-gray-50 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                <UploadCloud className="w-16 h-16 text-terracotta mb-4" />
                <span className="text-lg text-gray-600 font-medium">Click to upload or capture image</span>
              </label>
            </div>

            {preview && !result && (
              <div className="mb-6">
                <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded-lg shadow" />
                <button
                  onClick={handleUpload}
                  disabled={loading}
                  className="mt-6 bg-oliveGreen text-white px-8 py-3 rounded-full font-semibold hover:bg-opacity-90 transition-all disabled:opacity-50"
                >
                  {loading ? 'Processing...' : 'Analyze Image'}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="mb-6 border-2 border-dashed border-gray-300 rounded-xl p-4 flex flex-col items-center justify-center min-h-[300px] bg-gray-50">
            {/* The hidden canvas for capturing frames */}
            <canvas ref={canvasRef} className="hidden" />
            
            {/* The video for sourcing the webcam stream */}
            <video ref={videoRef} autoPlay playsInline muted className={`max-h-64 mx-auto rounded-lg shadow mb-4 ${cameraActive ? 'block' : 'hidden'}`} />

            {!cameraActive ? (
              <button onClick={startCamera} className="bg-oliveGreen text-white px-8 py-3 rounded-full font-semibold hover:bg-opacity-90 transition-all flex items-center shadow-lg">
                <Camera className="mr-2" /> Start Camera
              </button>
            ) : (
              <button onClick={stopCamera} className="mt-4 bg-terracotta text-white px-6 py-2 rounded-full font-semibold hover:bg-opacity-90 transition-all flex items-center shadow-md">
                <Square className="mr-2 w-4 h-4" /> Stop Camera
              </button>
            )}
          </div>
        )}

        {result && (
          <div className="mt-8 animate-fade-in">
            <h3 className="text-xl font-semibold mb-4">Analysis Result</h3>
            {result.detected_items.length === 0 ? (
              <p className="text-red-500 bg-red-50 p-4 rounded-lg">No food items detected. Try a clearer image or adjust camera.</p>
            ) : (
              <div>
                <img src={result.annotated_image} alt="Detected" className="max-h-64 mx-auto rounded-lg shadow mb-6 border-4 border-oliveGreen border-opacity-20" />
                <div className="flex flex-wrap gap-2 justify-center mb-6">
                  {result.detected_items.map((item, idx) => (
                    <span key={idx} className="bg-warmBeige text-oliveGreen px-4 py-2 rounded-full font-medium shadow-sm border border-oliveGreen border-opacity-20">
                      {item.item_name} ({(item.confidence * 100).toFixed(0)}%)
                    </span>
                  ))}
                </div>
                {!added ? (
                  <button
                    onClick={handleAddToInventory}
                    className="bg-terracotta text-white px-8 py-3 rounded-full font-semibold hover:bg-opacity-90 transition-all shadow-lg"
                  >
                    Add to Inventory
                  </button>
                ) : (
                  <p className="flex items-center justify-center text-green-600 font-semibold text-lg">
                    <CheckCircle className="mr-2" /> Added successfully!
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
