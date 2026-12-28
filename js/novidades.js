(() => {
  const todos = (seletor) => [...document.querySelectorAll(seletor)];
  const { estado, pintar, guardar } = window.FontTime;

  // Abrir e fechar todas de uma vez
  const notas = todos('.notas details');
  const botao = document.querySelector('[data-abrir]');
  const abrir = botao.textContent;
  const tudoAberto = () => notas.every((nota) => nota.open);
  const atualizar = () => { botao.textContent = tudoAberto() ? botao.dataset.fecharTexto : abrir; };
  botao.addEventListener('click', () => {
    const valor = !tudoAberto();
    notas.forEach((nota) => { nota.open = valor; });
    atualizar();
  });
  notas.forEach((nota) => nota.addEventListener('toggle', atualizar));

  // Um endereço como novidades/#v1-0-0 já abre a versão
  const mostrar = () => {
    const nota = document.getElementById(location.hash.slice(1));
    if (nota?.matches('details')) { nota.open = true; nota.scrollIntoView(); }
  };
  window.addEventListener('hashchange', mostrar);
  mostrar();

  const temas = todos('[data-tema]');
  const nomear = () => temas.forEach((item) => item.setAttribute('aria-label', estado.escuro ? item.dataset.paraClaro : item.dataset.paraEscuro));
  temas.forEach((item) => item.addEventListener('click', () => {
    estado.escuro = !estado.escuro;
    guardar('font-time-tema', estado.escuro ? 'escuro' : 'claro');
    pintar();
    nomear();
  }));
  nomear();

  // Idioma: guarda a escolha e, pela barra, mantém a versão que está na tela
  todos('[data-idioma]').forEach((item) => item.addEventListener('click', () => guardar('font-time-idioma', item.dataset.idioma)));
  document.querySelector('.doca-idioma').addEventListener('click', (evento) => {
    const nota = notas.filter((item) => item.getBoundingClientRect().top < innerHeight / 2).pop();
    evento.currentTarget.hash = nota ? nota.id : '';
  });

  // A barra flutuante só aparece depois que o bloco do topo sai da tela
  new IntersectionObserver(([entrada]) => {
    document.querySelector('.doca').toggleAttribute('data-visivel', !entrada.isIntersecting);
  }, { rootMargin: '0px 0px 1000000px 0px' }).observe(document.querySelector('#fim-topo'));
})();
