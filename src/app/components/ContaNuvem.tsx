import { acoesNuvem, responderDados, useNuvem } from '../nuvemEstado.ts';
import { LINK } from './variants.ts';

const FRASE = {
  desligado: 'Progresso salvo neste navegador.',
  conectando: 'Conectando à nuvem…',
  salvo: 'Progresso salvo na nuvem.',
  salvando: 'Salvando na nuvem…',
  erro: 'Sem conexão com a nuvem: o progresso fica salvo neste navegador.',
};

// onde o progresso está guardado, a conta Google (para jogar em outro aparelho) e o registro
// anônimo das runs
export function ContaNuvem() {
  const { situacao, email, dados } = useNuvem();
  return (
    <div data-conta-nuvem className="grid gap-1 text-small">
      <span className="text-page-ink-2">{FRASE[situacao]}</span>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {email ? (
          <>
            <span>Conta Google: {email}</span>
            <button type="button" className={LINK} onClick={() => void acoesNuvem.sair()}>
              Sair
            </button>
          </>
        ) : situacao !== 'desligado' ? (
          <button type="button" className={LINK} onClick={() => void acoesNuvem.entrar()}>
            Entrar com Google para jogar em outro aparelho
          </button>
        ) : null}
        {dados ? (
          <button type="button" className={LINK} onClick={() => responderDados(dados !== 'sim')}>
            {dados === 'sim' ? 'Parar de registrar minhas runs' : 'Registrar minhas runs'}
          </button>
        ) : null}
      </div>
    </div>
  );
}
