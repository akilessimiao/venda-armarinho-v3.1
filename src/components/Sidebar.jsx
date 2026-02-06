// src/components/Sidebar.jsx
import { useState } from 'react';
import useStore from '../store/useStore';
import SangriaModal from './modals/SangriaModal';
import toast from 'react-hot-toast';

export default function Sidebar() {
  const [search, setSearch] = useState('');
  const [sangriaOpen, setSangriaOpen] = useState(false);

  const ehAdmin = useStore(state => state.ehAdmin);
  const fazerBackup = useStore(state => state.fazerBackup);

  const produtos = useStore(state => state.produtos);
  const produtosFiltrados = produtos.filter(p =>
    p.descricao?.toLowerCase().includes(search.toLowerCase())
  );

  const handleLeituraZ = async () => {
    try {
      const { data: vendas, error } = await supabase
        .from('vendas')
        .select('*')
        .gte('data', new Date().toISOString().split('T')[0] + 'T00:00:00')
        .lte('data', new Date().toISOString().split('T')[0] + 'T23:59:59');

      if (error) throw error;

      const total = vendas.reduce((sum, v) => sum + v.total, 0);
      toast.success(`Leitura Z: Total do dia: ${formatarMoeda(total)}`);
      // Aqui você pode abrir um modal com detalhes
    } catch (err) {
      toast.error('Erro ao gerar leitura Z');
    }
  };

  const handleEstoque = () => {
    toast('Função de estoque em desenvolvimento');
    // Aqui abra um modal ou redirecione para tela de estoque
  };

  return (
    <aside className="w-80 md:w-96 bg-white rounded-xl shadow-lg p-6 overflow-y-auto">
      {/* Busca */}
      <h2 className="text-xl font-bold mb-4 text-[var(--dark)]">Busca de Produtos</h2>
      <input
        type="text"
        placeholder="Pesquisar produto..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--primary)] mb-4"
      />

      {/* Lista de produtos simplificada */}
      <div className="max-h-64 overflow-y-auto mb-6">
        {produtosFiltrados.map(prod => (
          <div key={prod.id} className="p-3 border-b border-gray-200 hover:bg-gray-50 cursor-pointer transition">
            <p className="font-medium">{prod.descricao}</p>
            <p className="text-[var(--primary)] font-bold">
              {formatarMoeda(prod.preco_venda)}
            </p>
            <p className="text-sm text-[var(--stock-high)]">Estoque: {prod.quantidade}</p>
          </div>
        ))}
        {produtosFiltrados.length === 0 && <p className="text-gray-500 text-center py-4">Nenhum produto encontrado</p>}
      </div>

      {/* Seção exclusiva do admin */}
      {ehAdmin && (
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="text-lg font-bold mb-4 text-[var(--dark)]">Ferramentas Administrativas</h3>

          <button
            onClick={() => setSangriaOpen(true)}
            className="w-full bg-red-600 hover:bg-red-700 text-white p-3 rounded-lg mb-3 font-medium transition shadow-sm"
          >
            Realizar Sangria
          </button>

          <button
            onClick={handleLeituraZ}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-lg mb-3 font-medium transition shadow-sm"
          >
            Leitura Z do Dia
          </button>

          <button
            onClick={handleEstoque}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg mb-3 font-medium transition shadow-sm"
          >
            Gerenciar Estoque
          </button>

          <button
            onClick={fazerBackup}
            className="w-full bg-green-600 hover:bg-green-700 text-white p-3 rounded-lg font-medium transition shadow-sm"
          >
            Gerar Backup
          </button>
        </div>
      )}

      {/* Modal de sangria */}
      {sangriaOpen && <SangriaModal onClose={() => setSangriaOpen(false)} />}
    </aside>
  );
}