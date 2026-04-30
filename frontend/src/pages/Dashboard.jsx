import { useState, useEffect } from 'react';
import api from '../api';
import "tailwindcss";


export default function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [limits, setLimits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tRes, lRes] = await Promise.all([
          api.get('/transactions'),
          api.get('/limits')
        ]);
        setTransactions(tRes.data.transactions);
        setLimits(lRes.data.limits);
        setLoading(false);
      } catch (e) {
        setError('Erro ao carregar dados');
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // total gasto por categoria (usado para comparar com limites)
  const totalsByCat = transactions.reduce((acc, t) => {
    const key = t.category_id ?? 'unassigned';
    acc[key] = (acc[key] || 0) + Number(t.amount);
    return acc;
  }, {});

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      {loading ? (
        <p className="text-gray-500">Carregando...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <>
          {/* Limites */}
          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Limites de categorias (mensais)</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full border border-gray-300">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border px-4 py-2 text-left">Categoria ID</th>
                    <th className="border px-4 py-2 text-left">Limite</th>
                    <th className="border px-4 py-2 text-left">Gasto Mensal</th>
                    <th className="border px-4 py-2 text-left">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {limits.map(l => {
                    const spent = totalsByCat[l.category_id] ?? 0;
                    const status = spent >= l.limit_amount ? 'Limite excedido' : 'Em dia';
                    return (
                      <tr key={l.id} className="hover:bg-gray-50">
                        <td className="border px-4 py-2">{l.category_id}</td>
                        <td className="border px-4 py-2">{l.limit_amount}</td>
                        <td className="border px-4 py-2">{spent}</td>
                        <td className="border px-4 py-2">{status}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
          {/* Lista de transações */}
          <section>
            <h2 className="text-xl font-semibold mb-4">Transações Recentes</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full border border-gray-300">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border px-4 py-2 text-left">ID</th>
                    <th className="border px-4 py-2 text-left">Descrição</th>
                    <th className="border px-4 py-2 text-left">Tipo</th>
                    <th className="border px-4 py-2 text-left">Categoria</th>
                    <th className="border px-4 py-2 text-left">Valor</th>
                    <th className="border px-4 py-2 text-left">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map(t => (
                    <tr key={t.id} className="hover:bg-gray-50">
                      <td className="border px-4 py-2">{t.id}</td>
                      <td className="border px-4 py-2">{t.description}</td>
                      <td className="border px-4 py-2">{t.transaction_type}</td>
                      <td className="border px-4 py-2">{t.category_name}</td>
                      <td className="border px-4 py-2">{t.amount}</td>
                      <td className="border px-4 py-2">{t.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
