// src/store/useStore.js
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

const useStore = create(
  persist(
    (set, get) => {
      // Mapeamento: apelido → email real no Supabase
      const usuariosMap = {
        admin: 'admin@armarinho.local',
        operador: 'operador@armarinho.local',
        beatriz: 'beatriz@armarinho.local',
        jarliane: 'jarliane@armarinho.local',
      };

      // Mapeamento reverso: email → nome exibido + perfil
      const perfisUsuarios = {
        'admin@armarinho.local':     { nome: 'Administrador', ehAdmin: true },
        'operador@armarinho.local':  { nome: 'Operador',      ehAdmin: false },
        'beatriz@armarinho.local':   { nome: 'Beatriz',       ehAdmin: false },
        'jarliane@armarinho.local':  { nome: 'Jarliane',      ehAdmin: false },
      };

      return {
        // Estado principal
        user: null,
        nomeExibido: 'Visitante',
        ehAdmin: false,
        produtos: [],
        clientes: [],
        carrinho: [],
        formaPagamento: 'pix',
        valorRecebido: 0,
        clienteSelecionado: null,

        // Login com Supabase + mapeamento de apelido
        login: async (apelido, senha) => {
          const email = usuariosMap[apelido];
          if (!email) {
            toast.error('Usuário não configurado');
            return { success: false };
          }

          try {
            const { data, error } = await supabase.auth.signInWithPassword({
              email,
              password: senha,
            });

            if (error) throw error;

            const perfil = perfisUsuarios[email] || {
              nome: email.split('@')[0],
              ehAdmin: false,
            };

            set({
              user: data.user,
              nomeExibido: perfil.nome,
              ehAdmin: perfil.ehAdmin,
            });

            await get().carregarDados();
            toast.success(`Bem-vindo, ${perfil.nome}!`);
            return { success: true };
          } catch (err) {
            toast.error(err.message || 'Usuário ou senha inválidos');
            return { success: false, message: err.message };
          }
        },

        logout: async () => {
          try {
            await supabase.auth.signOut();
            set({
              user: null,
              nomeExibido: 'Visitante',
              ehAdmin: false,
              carrinho: [],
              clienteSelecionado: null,
            });
            toast.success('Sessão encerrada');
          } catch (err) {
            toast.error('Erro ao sair');
          }
        },

        // Carregar dados reais do Supabase
        carregarDados: async () => {
          try {
            const { data: produtos } = await supabase
              .from('produtos')
              .select('*')
              .eq('ativo', true)
              .order('descricao');

            const { data: clientes } = await supabase
              .from('clientes')
              .select('*')
              .eq('ativo', true)
              .order('nome');

            set({
              produtos: produtos || [],
              clientes: clientes || [],
            });
          } catch (err) {
            console.error('Erro ao carregar dados:', err);
            toast.error('Falha ao carregar produtos/clientes');
          }
        },

        // Carrinho (local + persistido)
        adicionarAoCarrinho: (produto) => {
          if (produto.quantidade <= 0) {
            toast.error('Produto sem estoque');
            return false;
          }

          set(state => {
            const existe = state.carrinho.find(i => i.id === produto.id);
            if (existe) {
              if (existe.quantidade >= produto.quantidade) return state;
              return {
                carrinho: state.carrinho.map(i =>
                  i.id === produto.id ? { ...i, quantidade: i.quantidade + 1 } : i
                )
              };
            }
            return {
              carrinho: [...state.carrinho, { ...produto, quantidade: 1 }]
            };
          });
          return true;
        },

        removerDoCarrinho: (produtoId) => {
          set(state => ({
            carrinho: state.carrinho.filter(i => i.id !== produtoId)
          }));
        },

        atualizarQuantidadeItem: (produtoId, novaQtd) => {
          if (novaQtd < 1) return;
          set(state => {
            const item = state.carrinho.find(i => i.id === produtoId);
            if (!item) return state;

            const produtoOriginal = state.produtos.find(p => p.id === produtoId);
            if (novaQtd > produtoOriginal.quantidade) return state;

            return {
              carrinho: state.carrinho.map(i =>
                i.id === produtoId ? { ...i, quantidade: novaQtd } : i
              )
            };
          });
        },

        limparCarrinho: () => set({ carrinho: [] }),

        // Pagamento
        setFormaPagamento: (forma) => set({ formaPagamento: forma }),
        setValorRecebido: (valor) => set({ valorRecebido: Number(valor) || 0 }),

        getTroco: () => {
          const { formaPagamento, valorRecebido, carrinho } = get();
          if (formaPagamento !== 'money') return 0;
          const total = carrinho.reduce((sum, i) => sum + i.quantidade * i.preco_venda, 0);
          return Math.max(0, valorRecebido - total);
        },

        // Cliente
        setClienteSelecionado: (cliente) => set({ clienteSelecionado: cliente }),
        removerCliente: () => set({ clienteSelecionado: null }),

        // Finalizar venda (salva no Supabase)
        finalizarVenda: async () => {
          const state = get();
          const { carrinho, clienteSelecionado, formaPagamento, user, valorRecebido } = state;

          if (!user) return { success: false, message: 'Faça login primeiro' };
          if (carrinho.length === 0) return { success: false, message: 'Carrinho vazio' };

          const total = carrinho.reduce((sum, i) => sum + i.quantidade * i.preco_venda, 0);

          try {
            const { error: vendaError } = await supabase
              .from('vendas')
              .insert({
                usuario_id: user.id,
                cliente_id: clienteSelecionado?.id || null,
                total,
                itens: carrinho.map(i => ({
                  id: i.id,
                  descricao: i.descricao,
                  quantidade: i.quantidade,
                  preco_venda: i.preco_venda,
                })),
                forma_pagamento: formaPagamento,
                valor_recebido: formaPagamento === 'money' ? valorRecebido : null,
                data: new Date().toISOString(),
              });

            if (vendaError) throw vendaError;

            // Atualizar estoque
            for (const item of carrinho) {
              const { error: estoqueError } = await supabase
                .from('produtos')
                .update({ quantidade: item.quantidade - item.quantidade })
                .eq('id', item.id);

              if (estoqueError) throw estoqueError;
            }

            set({
              carrinho: [],
              clienteSelecionado: null,
              formaPagamento: 'pix',
              valorRecebido: 0,
            });

            await get().carregarDados();

            return { success: true };
          } catch (err) {
            console.error(err);
            return { success: false, message: err.message };
          }
        },

        // Sangria (somente admin)
        realizarSangria: async (valor, especificacao, senhaAdmin) => {
          const { user, ehAdmin } = get();

          if (!ehAdmin) return { success: false, message: 'Apenas administrador pode realizar sangria' };
          if (senhaAdmin !== 'java1814') return { success: false, message: 'Senha de administrador incorreta' };

          try {
            const { error } = await supabase
              .from('movimentacoes')
              .insert({
                tipo: 'sangria',
                valor,
                especificacao: especificacao || 'Sangria de caixa',
                usuario_id: user.id,
                data: new Date().toISOString(),
              });

            if (error) throw error;

            toast.success(`Sangria de ${valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} registrada`);
            return { success: true };
          } catch (err) {
            toast.error('Erro ao registrar sangria');
            return { success: false };
          }
        },

        // Backup local
        fazerBackup: () => {
          const data = {
            produtos: get().produtos,
            clientes: get().clientes,
            timestamp: new Date().toISOString(),
          };

          const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `backup-armarinho-${new Date().toISOString().split('T')[0]}.json`;
          a.click();
          URL.revokeObjectURL(url);

          toast.success('Backup local gerado com sucesso');
        },
      };
    },

    {
      name: 'armarinho-vendas-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        carrinho: state.carrinho,
        formaPagamento: state.formaPagamento,
        valorRecebido: state.valorRecebido,
        clienteSelecionado: state.clienteSelecionado,
      }),
    }
  )
);

export default useStore;