// src/components/Header.jsx
import useStore from '../store/useStore';

export default function Header() {
  const user = useStore(state => state.user);
  const logout = useStore(state => state.logout);

  // Mapeamento reverso: email → nome exibido
  const nomesUsuarios = {
    'admin@armarinho.local': 'Administrador',
    'operador@armarinho.local': 'Operador',
    'beatriz@armarinho.local': 'Beatriz',
    'jarliane@armarinho.local': 'Jarliane',
  };

  const nomeExibido = user ? (nomesUsuarios[user.email] || user.email.split('@')[0]) : 'Visitante';

  const ehAdmin = user?.email === 'admin@armarinho.local';

  return (
    <header className="bg-[var(--dark)] text-white p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <div className="text-2xl font-bold flex items-center gap-3">
          <span>🛒</span> Armarinho Completo
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="font-medium">Bem-vindo, {nomeExibido}</p>
            {ehAdmin && <p className="text-xs text-green-300">Admin (privilégios completos)</p>}
          </div>

          <button
            onClick={logout}
            className="bg-[var(--danger)] hover:bg-red-700 px-5 py-2 rounded-lg font-medium transition-colors"
          >
            Sair
          </button>
        </div>
      </div>
    </header>
  );
}