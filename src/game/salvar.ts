// Guardar a run em andamento e o progresso inteiro (para exportar e importar em arquivo).
//
// A run tem objetos repetidos (a mesma carta em mais de uma lista), e JSON comum duplicaria cada
// um. `empacotar` marca cada objeto na primeira vez ($id) e, nas próximas, só aponta para ele
// ($ref); `desempacotar` refaz as mesmas ligações.

type Valor = unknown;

export function empacotar(raiz: Valor): Valor {
  const ids = new Map<object, number>();
  const ir = (v: Valor): Valor => {
    if (Array.isArray(v)) return v.map(ir);
    if (!v || typeof v !== 'object') return v;
    const ja = ids.get(v);
    if (ja != null) return { $ref: ja };
    const id = ids.size;
    ids.set(v, id);
    const out: Record<string, Valor> = { $id: id };
    for (const [k, x] of Object.entries(v)) if (typeof x !== 'function') out[k] = ir(x);
    return out;
  };
  return ir(raiz);
}

export function desempacotar(raiz: Valor): Valor {
  const objs = new Map<number, Record<string, Valor>>();
  const ir = (v: Valor): Valor => {
    if (Array.isArray(v)) return v.map(ir);
    if (!v || typeof v !== 'object') return v;
    const o = v as Record<string, Valor>;
    if (typeof o.$ref === 'number') return objs.get(o.$ref);
    const out: Record<string, Valor> = {};
    if (typeof o.$id === 'number') objs.set(o.$id, out);
    for (const [k, x] of Object.entries(o)) if (k !== '$id') out[k] = ir(x);
    return out;
  };
  return ir(raiz);
}
