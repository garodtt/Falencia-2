// O estado da nuvem que a tela mostra (conectado, salvando, conta Google, se pode registrar as
// runs). Fica separado de nuvem.ts para os componentes não puxarem o Firebase inteiro: nuvem.ts é
// carregado sob demanda e preenche `acoesNuvem` quando chega.
import { create } from 'zustand';

export const DADOS = 'falencia-dados'; // 'sim' / 'nao': o jogador deixou registrar as runs?

export type Situacao = 'desligado' | 'conectando' | 'salvo' | 'salvando' | 'erro';
interface NuvemStore {
  situacao: Situacao;
  email: string | null; // conta Google ligada (null = só neste aparelho, anônimo)
  dados: 'sim' | 'nao' | null; // null = ainda não respondeu o aviso
}

function lerDados(): 'sim' | 'nao' | null {
  try {
    const v = localStorage.getItem(DADOS);
    return v === 'sim' || v === 'nao' ? v : null;
  } catch {
    return null;
  }
}

export const useNuvem = create<NuvemStore>()(() => ({
  situacao: 'desligado',
  email: null,
  dados: lerDados(),
}));

export function responderDados(sim: boolean) {
  try {
    localStorage.setItem(DADOS, sim ? 'sim' : 'nao');
  } catch {}
  useNuvem.setState({ dados: sim ? 'sim' : 'nao' });
}

// preenchidas por nuvem.ts quando ele carrega
export const acoesNuvem: { entrar: () => Promise<void>; sair: () => Promise<void> } = {
  entrar: async () => {},
  sair: async () => {},
};
