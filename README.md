<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/logo-white.svg">
  <img src="public/logo-dark.svg" width="230" alt="Font Time">
</picture>

# Font Time

O Font Time é um gerenciador de fontes para quem guarda muitas famílias tipográficas e usa apenas algumas em cada projeto. Adicione a pasta onde sua biblioteca já está, veja como um texto fica em cada família e ative as fontes que quiser usar em outros aplicativos. Uma busca só encontra o que está na biblioteca, nas coleções e no Google Fonts, e fontes novas entram arrastando arquivos, pastas inteiras ou ZIP, com a licença junto. Os arquivos originais continuam na pasta que você escolheu, inclusive quando ela é sincronizada por uma nuvem, como OneDrive, Google Drive, Dropbox ou iCloud.

![Página Início do Font Time, com a fonte do dia e um card para cada seção](docs/font-time-inicio.png)

**[Conheça o site do Font Time](https://eugilvando.github.io/font-time/)** · [Novidades da versão 1.1.0](https://github.com/eugilvando/font-time/releases/tag/v1.1.0)

## Baixar o Font Time

| Sistema | Download da versão 1.1.0 | Como usar |
| --- | --- | --- |
| Windows 10 e 11 · 64 bits | [Instalador (.exe)](https://github.com/eugilvando/font-time/releases/download/v1.1.0/font-time_1.1.0_x64-setup.exe) | Execute para instalar ou atualizar. |
| Windows 10 e 11 · 64 bits | [Edição portátil (.zip)](https://github.com/eugilvando/font-time/releases/download/v1.1.0/font-time_1.1.0_x64-portable.zip) | Extraia o ZIP e abra `font-time.exe`. |
| macOS (experimental) · Apple Silicon e Intel | [Instalador universal (.dmg) · 1.0.1](https://github.com/eugilvando/font-time/releases/download/v1.0.1/font-time_1.0.1_macos-universal.dmg) | Abra a imagem e arraste o Font Time para Aplicativos. |
| Ubuntu 24.04 LTS (experimental) · AMD64/x86-64 | [Pacote Debian (.deb)](https://github.com/eugilvando/font-time/releases/download/v1.1.0/font-time_1.1.0_ubuntu-24.04_amd64.deb) | Na pasta do download, execute `sudo apt install ./font-time_1.1.0_ubuntu-24.04_amd64.deb`. |

**macOS e Ubuntu são edições experimentais**, feitas para testar. A de macOS não tem a certificação da Apple, por isso o sistema mostra um alerta ao abrir. A cor do Windows, a bandeja e a atualização automática existem só no Windows.

Os arquivos SHA-256 para conferir os downloads e as novidades de cada versão ficam na [página de releases](https://github.com/eugilvando/font-time/releases).

## Novo na versão 1.1

- **Página Início**, com busca, fonte do dia e um card para cada seção.
- **ZIP e pastas inteiras**, copiados com a mesma organização de subpastas.
- **Licença junto da fonte**, ao importar ou instalar pelo Google Fonts.
- **Boas-vindas** para escolher cores, telas e comportamento na primeira abertura.
- **Filtros com ícones e cores**, menos fontes sem classificação e glifos com nome por extenso.

A lista completa está nas [novidades de cada versão](https://eugilvando.github.io/font-time/novidades/).

## Usar uma pasta como biblioteca

1. Na página **Início**, clique em **Adicionar pasta** e selecione a pasta das suas fontes. Se elas ficam em uma nuvem, escolha a pasta que ela sincroniza no computador e mantenha disponíveis localmente os arquivos que quiser visualizar ou ativar.
2. Em **Pastas**, navegue pelas subpastas. Digite uma frase no campo de amostra para ver o mesmo texto em todas as famílias.
3. Ligue o interruptor ao lado de uma família para ativá-la. **Ativas**, na página Início, reúne as que estão em uso.
4. Para incluir fontes novas, clique em **Instalar fontes** ou arraste arquivos, pastas ou ZIP para a janela. As pastas mantêm as subpastas, e cada ZIP vira uma pasta. Confira a lista e copie. Elas vão para a pasta principal e só são ativadas se você ligar **Ativar ao copiar**.
5. Ao terminar o projeto, desative as fontes que já não usa. Por padrão, elas continuam ativas ao fechar o aplicativo; mude em **Ajustes, Comportamento**.

## Funcionalidades

| Recurso | O que você pode fazer |
| --- | --- |
| Arrastar ZIP e pastas | Copiar pastas inteiras com a mesma organização e abrir ZIP sem extrair antes. O arquivo de licença vai junto, também com fontes soltas e do Google Fonts. |
| Biblioteca e pastas monitoradas | Navegar por subpastas, acompanhar alterações e localizar fontes TTF, OTF, TTC e OTC. |
| Busca e filtros | Procurar ao mesmo tempo na biblioteca, nas coleções e no Google Fonts. Filtrar por estado, categoria, etiqueta, peso, contraste, proporção e altura-x; achar variáveis, coloridas e duplicadas; salvar combinações. |
| Seleção e menu de contexto | Selecionar intervalos com Shift+clique e ativar, favoritar, organizar, comparar ou enviar à lixeira. |
| Página Início | Ver a fonte do dia e as últimas abertas, e ir direto para ativas, favoritas, recentes, do sistema e duplicadas. A primeira tela do app é configurável. |
| Família | Ver estilos, cascata, glifos, eixos, licença e arquivos. Copiar qualquer glifo, como texto ou SVG. |
| Comparar | Colocar até quatro famílias lado a lado com o mesmo texto. |
| Coleções | Reunir fontes por projeto, ativar todas de uma vez, importar, exportar e sincronizar por uma pasta em qualquer nuvem. |
| Google Fonts | Explorar o catálogo e instalar famílias pelo aplicativo. |
| Aparência e idioma | Tema claro ou escuro, sete cores de destaque ou a do Windows, menu no topo ou barra lateral, primeira tela à sua escolha, escala de 90% a 150%. Português do Brasil, inglês e espanhol. |
| Atualização | Verificar, baixar e instalar pelo próprio app, com assinatura conferida. |
| Adobe Bridge (experimental) | Ativar famílias ausentes ao abrir documentos do InDesign, Photoshop e Illustrator. A validação nos aplicativos Adobe está pendente. |

As notas de cada versão também ficam na [página de releases](https://github.com/eugilvando/font-time/releases).

## Imagens do aplicativo

Capturas da interface 1.1 com uma biblioteca de demonstração.

| Busca na página Início | Importar ZIP e pastas |
| --- | --- |
| ![Resultados da busca com a amostra de cada fonte](docs/font-time-busca.png) | ![Fontes de uma pasta com a subpasta de destino de cada uma e a licença junto](docs/font-time-importar.png) |
| **Boas-vindas** | **Filtros** |
| ![Escolha de tema e cor na primeira abertura, com prévia ao lado](docs/font-time-boas-vindas.png) | ![Filtros com ícones, cada um na cor da sua etiqueta](docs/font-time-filtros.png) |
| **Biblioteca** | **Ajustes** |
| ![Lista de famílias com a categoria de cada uma](docs/font-time-biblioteca.png) | ![Aparência nos Ajustes, com cores de destaque e idioma](docs/font-time-ajustes.png) |
| **Família** | **Eixos variáveis** |
| ![Família aberta, com capa, detalhes e estilos](docs/font-time-familia.png) | ![Eixos de uma fonte variável, com estilos prontos](docs/font-time-eixos.png) |
| **Comparar** | **Explorar o Google Fonts** |
| ![Três famílias lado a lado com o mesmo texto](docs/font-time-comparar.png) | ![Famílias do Google Fonts em cards coloridos](docs/font-time-explorar.png) |
| **Coleções** | **Arrastar para uma coleção** |
| ![Coleções, cada uma com sua cor](docs/font-time-colecoes.png) | ![Faixa de coleções no rodapé ao arrastar uma fonte](docs/font-time-arrastar.png) |

**Tema escuro, em grade**

![Biblioteca em grade no tema escuro](docs/font-time-grade.png)

## Executar o projeto no Windows

Com Node.js 22 ou superior, Rust estável, ferramentas de compilação C++ da Microsoft e WebView2 instalados, execute na pasta do projeto.

~~~sh
npm ci
npm run dev
~~~

Use `npm test` para os testes da interface e `cargo test --manifest-path src-tauri/Cargo.toml --locked` para os testes em Rust. Use `npm run build` para gerar `src-tauri/target/release/font-time.exe`. O comando `npm run instalador` gera o instalador para Windows.

Para ver a interface no navegador com dados de demonstração, use `npm run vite`. As regras visuais estão em [docs/design.md](docs/design.md).

Os dados do Font Time ficam em `%APPDATA%\com.eugilvando.fonttime`.

## Origem e licença

Font Time deriva do [Tuna Fonts de AtunFrito](https://github.com/atunfrito/tuna-fonts). O código de origem mantém os créditos e a [licença MIT](LICENSE). As licenças das fontes e dos demais componentes estão em [avisos de terceiros](THIRD-PARTY-NOTICES.md).
