import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Categories from './pages/Categories';
import Limits from './pages/Limits';
import Groups from './pages/Groups';
import Navbar from './components/Navbar';
import Layout from './components/Layout';
import { getToken, setToken } from './api';

export default function App() {
  const [user, setUser] = useState(false);

  // verifica token ao carregar a aplicação
  useEffect(() => {
    const token = getToken();
    if (token) {
      setToken(token);
      setUser(true);
    }
  }, []);

  const handleLogout = () => setUser(false);

  // usuário não autenticado → só rota de login
  if (!user) {
    return (
      <Router>
        <Routes>
          <Route path="/login" element={<Login onSuccess={() => setUser(true)} />} />
          <Route path="*" element={<Navigate replace to="/login" />} />
        </Routes>
      </Router>
    );
  }

  // usuário autenticado → rotas da aplicação
  return (
    <Router>
      <Navbar onLogout={handleLogout} />
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/limits" element={<Limits />} />
          <Route path="/groups" element={<Groups />} />
          <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
      </Layout>
    </Router>
  );
}
