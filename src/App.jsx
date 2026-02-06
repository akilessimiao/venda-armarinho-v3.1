// src/App.jsx
import useStore from './store/useStore';
import Login from './components/Login';
import Header from './components/Header';

function App() {  
  const user = useStore((state) => state.user);

  // Exemplo em Sidebar.jsx ou onde tiver botões administrativos
const ehAdmin = useStore(state => state.user?.email === 'admin@armarinho.local');

{ehAdmin && (
  <>
    <button className="w-full bg-purple-600 text-white p-3 rounded-lg mb-3">
      Gerenciar Estoque
    </button>
    <button className="w-full bg-red-600 text-white p-3 rounded-lg mb-3">
      Sangria
    </button>
    <button className="w-full bg-gray-700 text-white p-3 rounded-lg mb-3">
      Leitura Z
    </button>
    <button className="w-full bg-green-600 text-white p-3 rounded-lg mb-3">
      Backup
    </button>
  </>
)}
  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-[var(--light)] flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto p-4 md:p-6 flex gap-6">
        {/* Área esquerda: Sidebar / Busca / Produtos */}
        <aside className="w-96 bg-white rounded-xl shadow-lg p-6 overflow-y-auto">
          <h2 className="text-xl font-bold mb-4 text-[var(--dark)]">
            Busca de Produtos
          </h2>
          {/* Aqui vai a busca, lista de produtos, leitor de código de barras */}
          <p className="text-gray-600">Em construção...</p>
        </aside>

        {/* Área direita: Carrinho */}
        <section className="flex-1 bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-6 text-[var(--dark)]">
            Carrinho de Vendas
          </h2>
          {/* Aqui vai a lista de itens, total, formas de pagamento */}
          <p className="text-gray-500 italic">
            Ainda sem itens. Escaneie ou busque produtos na lateral.
          </p>
        </section>
      </main>
    </div>
  );
}

export default App;