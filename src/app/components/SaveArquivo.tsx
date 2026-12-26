import { A } from '../../game/actions.ts';
import { exportar } from '../../game/state.ts';
import { Icon } from './Icon.tsx';
import { LINK } from './variants.ts';

// guardar o progresso num arquivo e carregar de volta (contra limpar o cache do navegador)
export function SaveArquivo() {
  return (
    <div data-save-arquivo className="flex flex-wrap items-center gap-x-4 gap-y-1 text-small">
      <a
        className={LINK}
        download="falencia-progresso.json"
        href="#"
        // o arquivo é montado na hora do clique, com o progresso daquele momento
        onClick={(e) => {
          e.currentTarget.href =
            'data:application/json;charset=utf-8,' + encodeURIComponent(exportar());
        }}
      >
        <Icon name="bag" /> Baixar meu progresso
      </a>
      <label className={`${LINK} cursor-pointer`}>
        Carregar de um arquivo
        <input
          type="file"
          accept=".json,application/json"
          className="sr-only"
          onChange={(e) => {
            const f = e.currentTarget.files?.[0];
            e.currentTarget.value = '';
            if (f) void f.text().then((t) => A.importar(t));
          }}
        />
      </label>
    </div>
  );
}
