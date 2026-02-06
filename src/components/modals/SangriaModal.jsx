// src/components/modals/SangriaModal.jsx
import { useState } from 'react';
import useStore from '../../store/useStore';
import toast from 'react-hot-toast';

export default function SangriaModal({ onClose }) {
  const [valor, setValor] = useState('');
  const [especificacao, setEspecificacao] = useState('');
  const [senhaAdmin, setSenhaAdmin] = useState('');
  const [erro, setErro] = useState('');

  const realizarSangria = useStore(state => state.realizarSangria);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');

    const valorNum = parseFloat(valor);
    if (isNaN(valorNum) || valorNum <= 0) {
      setErro('Digite um valor válido maior que zero');
      return;
    }

    const resultado = await realizarSangria(valorNum, especificacao, senhaAdmin);

    if (resultado.success) {
      setValor('');
      setEspecificacao('');
      setSenhaAdmin('');
      onClose();
    } else {
      setErro(resultado.message || 'Erro ao realizar sangria');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md">
        <h3 className="text-xl font-bold mb-6 text-[var(--dark)] flex items-center gap-3">
          <span className="text-red-600">↓</span> Sangria de Caixa
        </h3>

        {erro && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-3 mb-4 rounded">
            {erro}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-gray-700 font-medium mb-2">Valor da sangria (R$)</label>
            <input
              type="number"
              step="0.01"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
              placeholder="Ex: 150.00"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">Especificação / Motivo</label>
            <textarea
              value={especificacao}
              onChange={(e) => setEspecificacao(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
              rows="3"
              placeholder="Ex: Pagamento de fornecedor, retirada para banco..."
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">Senha do Administrador</label>
            <input
              type="password"
              value={senhaAdmin}
              onChange={(e) => setSenhaAdmin(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
              placeholder="Senha de admin"
              required
            />
          </div>

          <div className="flex gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-500 text-white p-3 rounded-lg hover:bg-gray-600"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 bg-red-600 text-white p-3 rounded-lg hover:bg-red-700 font-bold"
            >
              Confirmar Sangria
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}