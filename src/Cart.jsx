// src/Cart.jsx
import useStore from './store/useStore';
import { formatarMoeda } from './utils/formatters';
import toast from 'react-hot-toast';
import CupomModal from './components/modals/CupomModal';
import { useState } from 'react';

export default function Cart() {
  const {
    carrinho,
    limparCarrinho,
    atualizarQuantidadeItem,
    removerDoCarrinho,
    formaPagamento,
    setFormaPagamento,
    valorRecebido,
    setValorRecebido,
    finalizarVenda,
    clienteSelecionado,
  } = useStore();

  const [cupomOpen, setCupomOpen] = useState(false);
  const [vendaFinalizada, setVendaFinalizada] = useState(null);

  const total = carrinho.reduce((sum, item) => sum + item.quantidade * item.preco_venda, 0);
  const troco = formaPagamento === 'money' ? Math.max(0, valorRecebido - total) : 0;

  const handleFinalizar = async () => {
    if (carrinho.length === 0) {
      toast.error('O carrinho está vazio');
      return;
    }

    const resultado = await finalizarVenda();

    if (resultado.success) {
      // Supondo que finalizarVenda retorne a venda salva (ajuste se necessário)
      setVendaFinalizada(resultado.venda || { total, itens: carrinho, forma_pagamento: formaPagamento });
      setCupomOpen(true);
      toast.success('Venda finalizada com sucesso!');
    } else {
      toast.error(resultado.message || 'Erro ao finalizar venda');
    }
  };

  const limpar = () => {
    if (window.confirm('Deseja realmente limpar o carrinho?')) {
      limparCarrinho();
      toast('Carrinho limpo');
    }
  };

  return (
    <section className="flex-1 bg-white rounded-xl shadow-lg p-4 md:p-6 flex flex-col">
      {/* Cabeçalho do carrinho */}
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-2xl font-bold text-[var(--dark)]">
          Carrinho de Vendas
          <span className="ml-2 text-lg text-gray-500">({carrinho.length} itens)</span>
        </h2>

        {carrinho.length > 0 && (
          <button
            onClick={limpar}
            className="bg-[var(--danger)] hover:bg-red-700 text-white px-5 py-2 rounded-lg font-medium transition"
          >
            Limpar Carrinho
          </button>
        )}
      </div>

      {/* Lista de itens */}
      <div className="flex-1 overflow-y-auto mb-6">
        {carrinho.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-500">
            <p className="text-2xl mb-3">🛒</p>
            <p className="text-lg">Seu carrinho está vazio</p>
            <p className="text-sm mt-2">Adicione produtos pela barra lateral</p>
          </div>
        ) : (
          carrinho.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 border-b border-gray-200 last:border-b-0 hover:bg-gray-50 transition"
            >
              <div className="flex-1 mb-3 sm:mb-0">
                <p className="font-medium text-[var(--dark)]">{item.descricao}</p>
                <p className="text-sm text-[var(--primary)] font-semibold">
                  {formatarMoeda(item.preco_venda)} × {item.quantidade}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center bg-gray-100 rounded-full px-3 py-1">
                  <button
                    onClick={() => atualizarQuantidadeItem(item.id, item.quantidade - 1)}
                    className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-[var(--danger)]"
                  >
                    –
                  </button>
                  <span className="w-10 text-center font-medium">{item.quantidade}</span>
                  <button
                    onClick={() => atualizarQuantidadeItem(item.id, item.quantidade + 1)}
                    className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-[var(--success)]"
                  >
                    +
                  </button>
                </div>

                <p className="font-bold text-right min-w-[80px]">
                  {formatarMoeda(item.quantidade * item.preco_venda)}
                </p>

                <button
                  onClick={() => removerDoCarrinho(item.id)}
                  className="text-[var(--danger)] hover:text-red-700 text-xl"
                >
                  ×
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Resumo e ações */}
      {carrinho.length > 0 && (
        <div className="border-t pt-6">
          <div className="space-y-3 mb-6">
            <div className="flex justify-between text-lg font-medium">
              <span>Total:</span>
              <span className="text-[var(--primary)] font-bold">{formatarMoeda(total)}</span>
            </div>

            {formaPagamento === 'money' && (
              <div className="flex justify-between text-lg">
                <span>Troco:</span>
                <span className="text-[var(--success)] font-bold">{formatarMoeda(troco)}</span>
              </div>
            )}
          </div>

          <button
            onClick={handleFinalizar}
            className="w-full bg-[var(--primary)] hover:bg-blue-700 text-white py-4 rounded-xl font-bold text-lg transition shadow-md"
          >
            Finalizar Venda
          </button>
        </div>
      )}

      {/* Modal de cupom */}
      {cupomOpen && vendaFinalizada && (
        <CupomModal
          onClose={() => setCupomOpen(false)}
          venda={vendaFinalizada}
          cliente={clienteSelecionado}
        />
      )}
    </section>
  );
}