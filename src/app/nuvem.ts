// Save na nuvem e registro anônimo das runs, no Firebase (plano grátis).
//
// - Todo jogador entra sozinho, sem cadastro (login anônimo). O progresso (Mochila, ouro, árvores e
//   a run em andamento) fica em saves/{uid} e é enviado alguns segundos depois de cada mudança.
// - "Entrar com Google" liga a conta anônima ao Google; em outro aparelho, entrar com a mesma
//   conta traz o progresso de lá.
// - O registro das runs (runs/) só é enviado se o jogador deixou (aviso no balcão).
// - As regras de segurança do Firestore (docs/FIREBASE.md) deixam cada um ler e gravar só o
//   próprio save e só criar registros de run.
//
// Este módulo é carregado sob demanda (main.ts), para não pesar na abertura do jogo. O motor não
// conhece o Firebase: ele avisa pelos ganchos hooks.salvou e hooks.fimRun.
import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  linkWithPopup,
  onAuthStateChanged,
  signInAnonymously,
  signInWithCredential,
  signOut,
  type User,
} from 'firebase/auth';
import { addDoc, collection, doc, getDoc, getFirestore, setDoc } from 'firebase/firestore/lite';
import { exportar, hooks, importar, render } from '../game/state.ts';
import type { ResumoRun } from '../game/state.ts';
import { acoesNuvem, useNuvem, type Situacao } from './nuvemEstado.ts';

// configuração pública do app da web (não é segredo: quem protege os dados são as regras)
const config = {
  apiKey: 'AIzaSyC4cRfTe0MbUrln5iA7ysyF9q29HtNWYqA',
  authDomain: 'falencia-roguelike.firebaseapp.com',
  projectId: 'falencia-roguelike',
  storageBucket: 'falencia-roguelike.firebasestorage.app',
  messagingSenderId: '37228632373',
  appId: '1:37228632373:web:93388a3d929dac34dcd47c',
};

// quanto esperar depois de uma mudança para enviar (junta várias jogadas num envio só)
const ESPERA = 15000;
const SALVO_EM = 'falencia-salvo-em'; // quando o save local mudou pela última vez

const local = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const guardar = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};

const app = initializeApp(config);
const auth = getAuth(app);
const db = getFirestore(app);
let usuario: User | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let pronto = false; // só envia depois de comparar com o que já está na nuvem

function situacao(s: Situacao) {
  useNuvem.setState({ situacao: s });
}

// manda o progresso agora
async function enviar() {
  timer = null;
  if (!usuario || !pronto) return;
  situacao('salvando');
  try {
    await setDoc(doc(db, 'saves', usuario.uid), {
      dados: exportar(),
      salvoEm: Number(local(SALVO_EM) || Date.now()),
    });
    situacao('salvo');
  } catch {
    situacao('erro');
  }
}
function agendar() {
  guardar(SALVO_EM, String(Date.now()));
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => void enviar(), ESPERA);
}

// ao entrar: quem é mais novo, o save daqui ou o da nuvem? O mais novo vale.
async function sincronizar(u: User) {
  situacao('conectando');
  pronto = false;
  try {
    const snap = await getDoc(doc(db, 'saves', u.uid));
    const nuvem = snap.exists() ? (snap.data() as { dados?: string; salvoEm?: number }) : null;
    const aqui = Number(local(SALVO_EM) || 0);
    if (nuvem?.dados && (nuvem.salvoEm || 0) > aqui) {
      importar(nuvem.dados);
      guardar(SALVO_EM, String(nuvem.salvoEm));
      render();
    }
    pronto = true;
    await enviar();
  } catch {
    situacao('erro');
  }
}

// liga a conta anônima ao Google; se essa conta Google já tem progresso (outro aparelho), entra
// nela e traz o progresso de lá
async function entrarComGoogle() {
  const prov = new GoogleAuthProvider();
  try {
    if (usuario) await linkWithPopup(usuario, prov);
  } catch (e) {
    const cred = GoogleAuthProvider.credentialFromError(e as never);
    if (!cred) return;
    guardar(SALVO_EM, '0'); // o progresso da conta Google ganha do deste aparelho
    await signInWithCredential(auth, cred);
  }
  useNuvem.setState({ email: auth.currentUser?.email || null });
}
async function sairDaConta() {
  await signOut(auth);
}

async function registrarRun(r: ResumoRun) {
  if (useNuvem.getState().dados !== 'sim' || !usuario) return;
  try {
    await addDoc(collection(db, 'runs'), { ...r, uid: usuario.uid, quando: Date.now() });
  } catch {}
}

export function ligarNuvem() {
  acoesNuvem.entrar = entrarComGoogle;
  acoesNuvem.sair = sairDaConta;
  hooks.salvou = agendar;
  hooks.fimRun = (r) => void registrarRun(r);
  // ao sair da aba, manda o que estiver pendente
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && timer) {
      clearTimeout(timer);
      void enviar();
    }
  });
  onAuthStateChanged(auth, (u) => {
    usuario = u;
    useNuvem.setState({ email: u?.email || null });
    if (u) void sincronizar(u);
    else void signInAnonymously(auth).catch(() => situacao('erro'));
  });
}
