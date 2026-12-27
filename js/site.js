(() => {
  const todos = (seletor, raiz = document) => [...raiz.querySelectorAll(seletor)];
  const um = (seletor, raiz = document) => raiz.querySelector(seletor);
  const { estado, pintar, guardar } = window.FontTime;
  const config = window.FONT_TIME_SITE ?? {};
  const raiz = document.documentElement;
  const ingles = raiz.lang === 'en';
  const texto = (portugues, traduzido) => (ingles ? traduzido : portugues);
  const apertar = (botoes, escolhido) => botoes.forEach((botao) => botao.setAttribute('aria-pressed', String(botao === escolhido)));
  const ligado = (botao) => botao.getAttribute('aria-checked') === 'true';

  // Tema, cor e tchan valem para a página inteira
  const temas = todos('[data-tema]');
  const tchans = todos('[data-tchan]');
  const modos = todos('[data-modo]');
  const atualizarAparencia = () => {
    pintar();
    temas.forEach((botao) => botao.setAttribute('aria-label', estado.escuro ? botao.dataset.paraClaro : botao.dataset.paraEscuro));
    tchans.forEach((botao) => botao.setAttribute('aria-checked', String(estado.tchan)));
    modos.forEach((botao) => botao.setAttribute('aria-pressed', String((botao.dataset.modo === 'tchan') === estado.tchan)));
  };
  temas.forEach((botao) => botao.addEventListener('click', () => {
    estado.escuro = !estado.escuro;
    guardar('font-time-tema', estado.escuro ? 'escuro' : 'claro');
    atualizarAparencia();
  }));
  const mudarTchan = (valor) => {
    estado.tchan = valor;
    guardar('font-time-cores', valor ? 'tchan' : 'menos');
    atualizarAparencia();
  };
  tchans.forEach((botao) => botao.addEventListener('click', () => mudarTchan(!estado.tchan)));
  modos.forEach((botao) => botao.addEventListener('click', () => mudarTchan(botao.dataset.modo === 'tchan')));
  const cores = todos('.cor');
  cores.forEach((botao) => botao.addEventListener('click', () => {
    estado.cor = botao.dataset.cor;
    apertar(cores, botao);
    atualizarAparencia();
  }));
  atualizarAparencia();

  // Demonstração do topo: frase, tamanho, ativação e filtros
  const frase = um('#texto');
  const amostras = todos('[data-amostra]');
  const mostrarFrase = () => {
    const valor = frase.value.trim() || frase.placeholder;
    amostras.forEach((amostra) => { amostra.textContent = valor; });
  };
  frase.addEventListener('input', mostrarFrase);
  const tamanho = um('#tamanho');
  const mostrarTamanho = () => raiz.style.setProperty('--tam', `${tamanho.value}px`);
  tamanho.addEventListener('input', mostrarTamanho);
  const familias = todos('[data-fonte]');
  const filtros = todos('[data-filtro]');
  let filtro = 'todas';
  const listar = () => {
    const ativas = familias.filter((familia) => ligado(um('[data-ativar]', familia))).length;
    const contas = { todas: familias.length, ativas, inativas: familias.length - ativas };
    familias.forEach((familia) => {
      familia.hidden = filtro !== 'todas' && (filtro === 'ativas') !== ligado(um('[data-ativar]', familia));
    });
    filtros.forEach((botao) => {
      um('[data-conta]', botao).textContent = contas[botao.dataset.filtro];
      botao.setAttribute('aria-pressed', String(botao.dataset.filtro === filtro));
    });
    um('[data-vazia]').hidden = contas[filtro] > 0;
    um('[data-resumo]').textContent = ativas === 1 ? texto('1 ativa agora.', '1 active now.') : texto(`${ativas} ativas agora.`, `${ativas} active now.`);
  };
  todos('[data-ativar]').forEach((botao) => botao.addEventListener('click', () => {
    botao.setAttribute('aria-checked', String(!ligado(botao)));
    listar();
  }));
  filtros.forEach((botao) => botao.addEventListener('click', () => { filtro = botao.dataset.filtro; listar(); }));

  // Comparar: de uma a quatro famílias; a quinta tira a mais antiga
  const pares = [['bp', 'bi'], ['yp', 'yi'], ['up', 'ui'], ['lp', 'li']];
  const opcoes = todos('[data-comparar]');
  let comparadas = opcoes.filter((botao) => botao.getAttribute('aria-pressed') === 'true').map((botao) => botao.dataset.comparar);
  opcoes.forEach((botao) => botao.addEventListener('click', () => {
    const nome = botao.dataset.comparar;
    if (!comparadas.includes(nome)) comparadas = [...comparadas, nome].slice(-4);
    else if (comparadas.length > 1) comparadas = comparadas.filter((item) => item !== nome);
    opcoes.forEach((opcao) => opcao.setAttribute('aria-pressed', String(comparadas.includes(opcao.dataset.comparar))));
    todos('[data-cartao]').forEach((cartao) => {
      const lugar = comparadas.indexOf(cartao.dataset.cartao);
      cartao.hidden = lugar < 0;
      if (lugar < 0) return;
      cartao.style.order = lugar;
      cartao.style.background = `var(--${pares[lugar][0]})`;
      cartao.style.color = `var(--${pares[lugar][1]})`;
    });
  }));

  // Eixos variáveis
  todos('[data-eixo]').forEach((controle) => {
    const mostrar = () => {
      raiz.style.setProperty(`--${controle.dataset.eixo}`, controle.value);
      um(`[data-valor="${controle.dataset.eixo}"]`).textContent = controle.value;
    };
    controle.addEventListener('input', mostrar);
    mostrar();
  });

  // Glifos
  const glifos = todos('[data-glifo]');
  glifos.forEach((botao) => botao.addEventListener('click', () => {
    apertar(glifos, botao);
    um('#glifo').textContent = botao.dataset.glifo;
    um('#codigo').textContent = `U+${botao.dataset.glifo.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`;
  }));

  // Google Fonts, coleções e filtro por medida
  todos('.instalar').forEach((botao) => botao.addEventListener('click', () => {
    const tem = botao.getAttribute('aria-pressed') !== 'true';
    botao.setAttribute('aria-pressed', String(tem));
    botao.textContent = tem ? texto('Na biblioteca', 'In library') : texto('Instalar', 'Install');
  }));
  todos('[data-colecao]').forEach((botao) => botao.addEventListener('click', () => {
    const liga = !ligado(botao);
    const colecao = botao.closest('.colecao');
    botao.setAttribute('aria-checked', String(liga));
    colecao.dataset.ligada = liga;
    um('[data-estado]', colecao).textContent = liga ? texto('todas ativas', 'all active') : texto('desligadas', 'off');
  }));
  const medidas = todos('.medida');
  const barras = todos('#barras span');
  medidas.forEach((botao) => botao.addEventListener('click', () => {
    apertar(medidas, botao);
    botao.dataset.barras.split(' ').forEach((altura, i) => { barras[i].style.height = `${altura}%`; });
  }));

  // O navegador pode guardar o que foi digitado ao recarregar
  mostrarFrase();
  mostrarTamanho();
  listar();

  // Downloads da versão em js/config.js; sem ela, os botões abrem a última versão no GitHub
  if (/^\d+\.\d+\.\d+$/.test(config.versao ?? '')) {
    todos('[data-versao]').forEach((item) => { item.textContent = config.versao; });
    todos('[data-arquivo]').forEach((link) => {
      link.href = `https://github.com/eugilvando/font-time/releases/download/v${config.versao}/font-time_${config.versao}_${link.dataset.arquivo}`;
    });
  }

  // Apoio pelo PayPal: sem link válido, o bloco não aparece no site publicado
  const link = (config.paypal ?? '').trim();
  const valido = /^https:\/\/(www\.)?(paypal\.com|paypal\.me)\/\S+$/.test(link);
  const visivel = valido || !location.hostname.endsWith('.github.io');
  const doar = um('[data-paypal]');
  um('#apoiar').hidden = !visivel;
  todos('[data-apoiar]').forEach((item) => { item.hidden = !visivel; });
  if (valido) {
    doar.href = link;
  } else {
    doar.removeAttribute('href');
    doar.setAttribute('aria-disabled', 'true');
    um('[data-paypal-nota]').textContent = texto('Prévia: o link do PayPal ainda não foi colocado.', 'Preview: the PayPal link is not set yet.');
  }

  // Idioma: guarda a escolha, e a barra leva para a mesma seção
  todos('[data-idioma]').forEach((item) => item.addEventListener('click', () => guardar('font-time-idioma', item.dataset.idioma)));
  um('.doca-idioma').addEventListener('click', (evento) => {
    const secao = todos('main section[id]').filter((item) => !item.hidden && item.getBoundingClientRect().top < innerHeight / 2).pop();
    evento.currentTarget.hash = secao ? secao.id : '';
  });

  // A barra flutuante só aparece depois que o bloco do topo sai da tela
  new IntersectionObserver(([entrada]) => {
    um('.doca').toggleAttribute('data-visivel', !entrada.isIntersecting);
  }, { rootMargin: '0px 0px 1000000px 0px' }).observe(um('#fim-topo'));
})();
