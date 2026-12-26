import { responderDados, useNuvem } from '../nuvemEstado.ts';
import { PAPER, STAMP } from './variants.ts';

// pergunta uma vez se pode registrar as runs (sem identificar o jogador), como pede a LGPD
export function AvisoDados() {
  const dados = useNuvem((s) => s.dados);
  if (dados) return null;
  return (
    <div
      data-aviso-dados
      className="grid gap-2 rounded-print border-2 border-line bg-paper p-3 text-small text-ink"
    >
      <b className="text-md">Ajude a melhorar o jogo</b>
      <span>
        Posso registrar como foram as suas runs: rei, até onde chegou, para quem perdeu e o que
        tinha comprado. Não guarda nome nem e-mail, e dá para desligar quando quiser.
      </span>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={STAMP} onClick={() => responderDados(true)}>
          Pode registrar
        </button>
        <button type="button" className={PAPER} onClick={() => responderDados(false)}>
          Não, obrigado
        </button>
      </div>
    </div>
  );
}
