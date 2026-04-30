import { Link, useNavigate } from 'react-router-dom';
import { setToken, getToken } from '../api';

export default function Navbar({ onLogout }) {
  const navigate = useNavigate();
  const handleLogout = () => {
    setToken(null);
    onLogout();
    navigate('/login');
  };

  const logged = !!getToken();

  return (
    <nav className="bg-gray-100 p-4 mb-4 flex flex-wrap items-center">
      <Link to="/" className="mr-4 text-blue-600 hover:underline">
        Dashboard
      </Link>
      <Link to="/transactions" className="mr-4 text-blue-600 hover:underline">
        Transações
      </Link>
      <Link to="/categories" className="mr-4 text-blue-600 hover:underline">
        Categorias
      </Link>
      <Link to="/limits" className="mr-4 text-blue-600 hover:underline">
        Limites
      </Link>
      <Link to="/groups" className="mr-4 text-blue-600 hover:underline">
        Grupos
      </Link>
      {logged && (
        <button
          onClick={handleLogout}
          className="ml-auto bg-red-500 text-white px-3 py-1 rounded"
        >
          Logout
        </button>
      )}
    </nav>
  );
}
