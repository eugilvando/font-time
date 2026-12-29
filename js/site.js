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

  // Soltar o ZIP: a árvore entra de novo, linha por linha
  const cena = um('.zip-cena');
  todos('.zip-arvore li').forEach((item, i) => { item.style.animationDelay = `${.35 + i * .07}s`; });
  um('[data-soltar]').addEventListener('click', () => {
    delete cena.dataset.soltando;
    void cena.offsetWidth;
    cena.dataset.soltando = '';
  });

  // Uma busca para tudo
  const achados = um('.achados');
  const [daBiblioteca, daColecao, doGoogle] = [...achados.children].map((item) => item.cloneNode(true));
  const acervo = [
    ...['Fraunces', 'Playfair Display', 'DM Serif Display', 'Space Grotesk', 'Syne', 'JetBrains Mono'].map((nome) => [daBiblioteca, nome]),
    ...texto(['Placas e sinalização', 'Revista', 'Identidade visual', 'Aplicativo', 'Convites'], ['Plaques and signage', 'Magazine', 'Brand identity', 'Mobile app', 'Invitations']).map((nome) => [daColecao, nome]),
    ...['Playpen Sans', 'Roboto', 'Lora', 'Space Mono', 'Archivo', 'Merriweather', 'Inter', 'Caveat', 'Bebas Neue', 'Work Sans'].map((nome) => [doGoogle, nome])
  ];
  const simples = (valor) => valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const busca = um('[data-busca]');
  const buscar = () => {
    const termo = simples(busca.value);
    const vistos = new Map();
    const itens = acervo.filter(([modelo, nome]) => {
      if (!termo || !simples(nome).split(' ').some((parte, i, partes) => partes.slice(i).join(' ').startsWith(termo))) return false;
      vistos.set(modelo, (vistos.get(modelo) ?? 0) + 1);
      return vistos.get(modelo) <= 1;
    }).map(([modelo, nome]) => {
      const item = modelo.cloneNode(true);
      um('b', item).textContent = nome;
      return item;
    });
    if (!itens.length) {
      const item = document.createElement('li');
      item.textContent = termo ? texto('Nada com esse nome aqui.', 'Nothing by that name here.') : texto('Digite para buscar. Tente “space” ou “lora”.', 'Type to search. Try “space” or “lora”.');
      itens.push(item);
    }
    achados.replaceChildren(...itens);
  };
  busca.addEventListener('input', buscar);
  if (busca.value !== busca.defaultValue) buscar();

  // Filtros por tipo: sem nenhum ligado, aparecem três de tipos diferentes
  const tipos = todos('[data-tipo]');
  const doTipo = todos('[data-de]');
  tipos.forEach((botao) => botao.addEventListener('click', () => {
    botao.setAttribute('aria-pressed', String(botao.getAttribute('aria-pressed') !== 'true'));
    const ligados = tipos.filter((item) => item.getAttribute('aria-pressed') === 'true').map((item) => item.dataset.tipo);
    let resta = 3;
    const usados = new Set();
    const vez = (item) => {
      if (ligados.length) return ligados.includes(item.dataset.de);
      const novo = !usados.has(item.dataset.de);
      usados.add(item.dataset.de);
      return novo;
    };
    doTipo.forEach((item) => { item.hidden = !(vez(item) && resta-- > 0); });
  }));

  // Copiar o glifo em SVG, de verdade
  const copiar = um('[data-copiar]');
  const aviso = um('span', copiar);
  const rotulo = aviso.textContent;
  let espera;
  copiar.addEventListener('click', async () => {
    const desenho = um('[data-desenho]');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${desenho.getAttribute('viewBox')}"><path d="${um('path', desenho).getAttribute('d')}"/></svg>`;
    try {
      await navigator.clipboard.writeText(svg);
      aviso.textContent = texto('Copiado', 'Copied');
    } catch {
      aviso.textContent = texto('Não deu para copiar', 'Could not copy');
    }
    clearTimeout(espera);
    espera = setTimeout(() => { aviso.textContent = rotulo; }, 2200);
  });

  // Telas do app
  const telas = todos('[data-tela]');
  telas.forEach((botao) => botao.addEventListener('click', () => {
    apertar(telas, botao);
    um('#tela').src = botao.dataset.tela;
    um('#tela').alt = botao.dataset.alt;
  }));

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
      const versao = (link.dataset.arquivo.startsWith('macos') && config.versaoMac) || config.versao;
      link.href = `https://github.com/eugilvando/font-time/releases/download/v${versao}/font-time_${versao}_${link.dataset.arquivo}`;
      if (versao !== config.versao) link.append(` (${versao})`);
    });
  }

  // Apoio pelo PayPal: sem link válido, o bloco não aparece no site publicado
  const link = (texto(config.paypal, config.paypalEn) ?? '').trim();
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
