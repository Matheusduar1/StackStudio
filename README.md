<div align="center">

# 🧊 StackStudio Pro

**Editor de Pixel Art e Criador de Sprite Stacking 3D diretamente no navegador**

[![HTML5](https://img.shields.io/badge/HTML5-Sem%C3%A2ntico-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/pt-BR/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-Grid%20%26%20Flex-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/pt-BR/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla%20ES6%2B-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript)
[![Arquitetura](https://img.shields.io/badge/Arquitetura-MVC-4F8CFF?style=for-the-badge)](#arquitetura-mvc-e-html5-semântico)
[![Dependências](https://img.shields.io/badge/Depend%C3%AAncias-Zero-2A9D8F?style=for-the-badge)](#como-executar)

<br>

**Idealizado e desenvolvido por [Matheus Duarte](https://github.com/Matheusduar1)**

[![GitHub Matheus Duarte](https://img.shields.io/badge/GitHub-Matheusduar1-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Matheusduar1)

</div>

---

## Sobre o Projeto

O **StackStudio Pro** é um editor completo de **Sprite Stacking** (empilhamento de sprites 2D para gerar objetos 3D rotacionáveis em estilo retrô/voxel) construído 100% com **HTML5 semântico, CSS3 puro e JavaScript Vanilla no padrão MVC**, sem frameworks ou bibliotecas externas.

Em vez de trabalhar com camadas 2D desconexas, o editor utiliza um **volume 3D unificado em memória (`Uint32Array`)**. Isso permite desenhar um modelo olhando por **Topo/Base, Frente, Trás, Lado Esquerdo ou Lado Direito** enquanto o sistema sincroniza automaticamente todos os voxels em uma **tira horizontal única (Base → Topo)** e renderiza o resultado em **360° em tempo real**.

---

## Principais Funcionalidades

### Edição Multi-Eixo & Tira Única
- **5 Vistas Sincronizadas**: alterne instantaneamente entre **Topo/Base (`Z`)**, **Frente (`Y`)**, **Trás (`-Y`)**, **Lado Esquerdo (`X`)** e **Lado Direito (`-X`)**. Qualquer pixel editado em qualquer face atualiza a tira horizontal de camadas automaticamente.
- **Modo Camada Focada + Modo Tira Lado a Lado**: edite uma fatia isolada com *Onion Skin* de visibilidade reforçada e opacidade ajustável (25%–85%), ou visualize e pinte todas as camadas da esquerda (Base) até a direita (Topo) simultaneamente.
- **Conversor Exclusivo Sprite Comum (2D → 3D de Baixo para Cima)**: envie qualquer sprite 2D comum e o sistema lê linha a linha **da base até o topo** (pés → Base 1, cabeça → Topo), esculpindo automaticamente camadas 3D rotacionáveis (perfis *Orgânico*, *Extrusão*, *Relevo* ou *Fatia Plana*).
- **Fundos de Alto Contraste**: alterne entre fundos **Neutro**, **Claro**, **Escuro** e **Contraste** sincronizados no Editor 2D, Visualizador 360° e Tira de Camadas para visualizar cores escuras e claras sem perda.
- **Dimensões Personalizadas**: defina largura (`X`), altura (`Y`) e profundidade/camadas (`Z`) antes de começar, ou carregue modelos prontos (**Carro 3D** e **Casa & Árvore**).

### Ferramentas de Pixel Art
- **Lápis (`V`)** com pincel ajustável (`1×1` a `4×4`) e **borracha rápida no botão direito** (apagar contínuo sem trocar de ferramenta).
- **Borracha (`C`)**, **Balde de Tinta (`G`)** com *flood fill*, **Linha (`L`)** com pré-visualização em tempo real (algoritmo de Bresenham) e **Conta-Gotas (`I` ou segurando `Alt`)**.
- **Espelhamento X e Y**, **Grade de Pixels**, **Paleta customizável** e histórico completo de **Desfazer / Refazer** (até 50 estados).

### Visualizador 360° em Tempo Real
- **Rotação livre em 360°**: arraste diretamente no visualizador para girar o modelo e ajustar a inclinação (*pitch*).
- **Movimentação (Pan) intuitiva**: segure **`Espaço` + arraste** para mover o objeto na tela; solte o `Espaço` para voltar a girar.
- **Controles 3D dedicados**: zoom pelo scroll, ajuste fino de espessura entre fatias, inclinação, sombreamento automático por altura, auto-rotação contínua e bússola indicando a frente do modelo.

### Interface Profissional & Produtividade
- **Barra de Menus estilo Photoshop**: menus suspensos (*Arquivo, Editar, Camadas, Vista/Eixo, 3D, Janela*) com navegação fluida por hover e barra contextual de opções rápidas.
- **Painéis Totalmente Redimensionáveis**: arraste os divisores verticais e horizontais para adaptar a área de trabalho; clique duplo em qualquer divisor para restaurar o padrão.
- **Atalhos 100% Customizáveis**: remapeie qualquer tecla pelo modal de atalhos com salvamento automático em `localStorage`, além de presets prontos (**Padrão**, **Estilo Aseprite** e **Estilo Photoshop**).
- **Importação e Exportação Pixel-Perfect**: exporte ou importe tiras horizontais em **PNG** sem anti-aliasing, prontas para uso imediato em game engines.
- **Spritesheets em Grade (várias linhas)**: ao importar, o tamanho de cada quadro é detectado automaticamente pelo conteúdo da imagem e as linhas são lidas como continuação umas das outras (`1 2 3 4 5` / `6 7 8 9 10` → camadas `Z 1..10`). Quadros vazios no fim da última linha são ignorados e o botão **🔍 Detectar grade automaticamente** no modal *Refatiar* refaz a detecção a qualquer momento.

---

## Controles e Atalhos Padrão

### Mouse e Navegação

| Área | Ação | Comando |
| :--- | :--- | :--- |
| **Editor 2D** | Pintar | Botão Esquerdo |
| **Editor 2D** | Apagar rápido (com Lápis ativo) | Botão Direito (clique ou arraste) |
| **Editor 2D** | Conta-Gotas temporário | Segurar `Alt` + Clique Esquerdo |
| **Editor 2D** | Zoom focado no cursor | Scroll do Mouse |
| **Editor 2D** | Mover tela (Pan) | Segurar `Espaço` + Arrastar (ou Botão do Meio) |
| **Visualizador 3D** | Girar 360° e inclinar | Arrastar (sem `Espaço`) |
| **Visualizador 3D** | Mover visualizador (Pan) | Segurar `Espaço` + Arrastar (ou Botão do Meio) |
| **Visualizador 3D** | Aproximar / Afastar | Scroll do Mouse |

### Teclado (Preset Padrão — Customizável)

| Tecla | Ação | Tecla | Ação |
| :--- | :--- | :--- | :--- |
| `V` | Lápis | `1` – `5` | Eixos: Topo, Frente, Trás, Esq., Dir. |
| `C` | Borracha | `[` / `]` | Fatia anterior / Próxima fatia |
| `G` | Balde de Tinta | `T` | Alternar Modo Tira Lado a Lado |
| `L` | Ferramenta Linha | `O` | Alternar Onion Skin |
| `I` / `Alt` | Conta-Gotas / Temporário | `H` | Alternar Grade de Pixels |
| `M` | Espelho Horizontal (X) | `R` | Auto-Girar 360° |
| `Ctrl+Z` | Desfazer | `Ctrl+Y` | Refazer |
| `Ctrl+N` | Novo Projeto | `Ctrl+S` | Exportar Tira PNG |

---

## Arquitetura MVC e HTML5 Semântico

O projeto foi estruturado com separação estrita de responsabilidades e **zero elementos `<div>`** no markup principal, utilizando exclusivamente tags semânticas do HTML5 (`<header>`, `<nav>`, `<menu>`, `<main>`, `<aside>`, `<section>`, `<figure>`, `<ol>`, `<hr role="separator">`, `<fieldset>`, `<output>`, `<footer>` e `<dialog>`).

```text
stackstudio/
├── index.html          # Estrutura semântica HTML5 e modais nativos (<dialog>)
├── css/
│   └── style.css       # Layout responsivo em CSS Grid, tema escuro e resizers
├── js/
│   ├── model.js        # Model: volume 3D (Uint32Array), 5 eixos, histórico, atalhos e PNG
│   ├── view.js         # View: canvas 2D, renderizador 360° em cache, paleta e tira inferior
│   └── controller.js   # Controller: eventos, menus, redimensionamento, atalhos e loop 3D
└── README.md           # Documentação do projeto