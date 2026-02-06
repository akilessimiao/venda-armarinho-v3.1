// src/components/Login.jsx
import { useState } from 'react';
import useStore from '../store/useStore'; // ajuste o caminho se necessário (ex: '../../store/useStore')

export default function Login() {
  const [usuario, setUsuario] = useState('admin','operador', 'beatriz', 'jarliane');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  const login = useStore(state => state.login);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');

    // Remendo temporário: transforma "admin" em "admin@armarinho.local"
    const email = `${usuario.toLowerCase()}@armarinho.local`;

    const resultado = await login(email, senha);

    if (!resultado.success) {
      setErro(resultado.message || 'Usuário ou senha inválidos');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-gray-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl p-10 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800 flex items-center justify-center gap-3">
          <span>🛒</span> Sistema de Vendas
        </h1>

        {erro && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded">
            {erro}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-gray-700 font-medium mb-2">Usuário</label>
            <select
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="admin">Administrador</option>
              <option value="operador">Operador</option>
              <option value="beatriz">beatriz</option>
              <option value="jarliane">jarliane</option>
            </select>
            
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">Senha</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Digite sua senha"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white p-4 rounded-lg font-bold hover:bg-blue-700 transition-colors"
          >
            Entrar
          </button>

          <button onClick={async () => {
              try {
                const { error } = await supabase.auth.getSession();
                if (error) throw error;
                toast.success('Conexão OK!');
              } catch (err) {
                toast.error('Erro de conexão: ' + err.message);
              }
            }} className="w-full bg-gray-600 text-white p-3 rounded-lg mt-4">
              Testar Conexão Supabase
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Escolha o usuario:<br />
          Escreva a senha correspondente:<br />
        </p>
      </div>
    </div>
  );
}