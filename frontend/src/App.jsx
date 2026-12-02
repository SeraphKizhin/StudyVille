import { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
  const [status, setStatus] = useState('Connecting...');

  useEffect(() => {
    axios.get('http://localhost:8080/api/health')
      .then(res => setStatus(res.data))
      .catch(() => setStatus('Failed to connect to backend'));
  }, []);

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>StudyVille</h1>
      <p>Backend Status: <strong>{status}</strong></p>
    </div>
  );
}

export default App;