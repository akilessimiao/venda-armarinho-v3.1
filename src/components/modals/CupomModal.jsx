// src/components/modals/CupomModal.jsx
import { formatarMoeda, formatarDataHora } from '../utils/formatters';

export default function CupomModal({ onClose, venda, cliente }) {
  const enviarWhatsApp = () => {
    if (!cliente?.whatsapp) {
      alert('Cliente sem WhatsApp cadastrado');
      return;
    }

    const whatsapp = cliente.whatsapp.replace(/\D/g, '');
    const total = formatarMoeda(venda.total);

    const texto = encodeURIComponent(
      `*Cupom de Venda*\n\n` +
      `Data: ${formatarDataHora(venda.data)}\n` +
      `Cliente: ${cliente.nome}\n` +
      `Total: ${total}\n` +
      `Forma: ${venda.forma_pagamento.toUpperCase()}\n\n` +
      `Itens:\n` +
      venda.itens.map(i => `- ${i.descricao} × ${i.quantidade} = ${formatarMoeda(i.quantidade * i.preco_venda)}`).join('\n') +
      `\n\nObrigado pela preferência!`
    );

    window.open(`https://wa.me/55${whatsapp}?text=${texto}`, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <h3 className="text-2xl font-bold mb-6 text-center text-[var(--dark)]">
          Cupom Fiscal
        </h3>

        <div className="bg-gray-50 p-5 rounded-lg mb-6 font-mono text-sm">
          <p className="text-center font-bold text-lg mb-4">Armarinho Completo</p>
          <p className="text-center mb-4">Data: {formatarDataHora(venda.data)}</p>

          {cliente && (
            <p className="mb-4">
              Cliente: <strong>{cliente.nome}</strong><br />
              {cliente.documento && `Doc: ${cliente.documento}`}
            </p>
          )}

          <div className="border-t border-b py-4 mb-4">
            {venda.itens.map((item, idx) => (
              <div key={idx} className="flex justify-between mb-2">
                <span>{item.descricao} × {item.quantidade}</span>
                <span>{formatarMoeda(item.quantidade * item.preco_venda)}</span>
              </div>
            ))}
          </div>

          <div className="flex justify-between font-bold text-lg">
            <span>Total:</span>
            <span className="text-[var(--primary)]">{formatarMoeda(venda.total)}</span>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white p-3 rounded-lg"
          >
            Fechar
          </button>
          <button
            onClick={enviarWhatsApp}
            className="flex-1 bg-[var(--whatsapp)] hover:bg-green-700 text-white p-3 rounded-lg font-bold"
          >
            Enviar WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}