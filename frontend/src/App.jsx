import { Routes, Route } from 'react-router-dom';

import Home from './pages/Home/Home';
import { LoginPage, RegisterPage } from './pages/Auth/Auth';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
    </Routes>
  );
}

export default App;