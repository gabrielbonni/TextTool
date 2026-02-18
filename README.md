# TextTool

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-green.svg?style=for-the-badge)
![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Windows-lightgrey.svg?style=for-the-badge&logo=apple&logoColor=white)
![Built With](https://img.shields.io/badge/built%20with-Electron%20%7C%20React%20%7C%20Gemini-purple.svg?style=for-the-badge)

**TextTool** é um assistente de escrita invisível e avançado para macOS e Windows. Utilizando a inteligência artificial do **Google Gemini**, ele aprimora, traduz e transforma textos instantaneamente, integrando-se perfeitamente ao seu fluxo de trabalho através da barra de menus.

---

## 📥 Download

Baixe a versão mais recente para o seu sistema operacional:

| Sistema Operacional | Link de Download |
| :--- | :--- |
| **Windows** | [Download para Windows](https://github.com/gabrielbonni/TextTool/releases/tag/WINDOWS) |
| **macOS** | [Download para macOS](https://github.com/gabrielbonni/TextTool/releases/tag/macOS) |

---

## 🚀 Funcionalidades Principais

O TextTool oferece **5 modos de operação**, acessíveis via atalho global:

### 1. ✨ Melhorar 
Corrige gramática, ortografia e pontuação.
- **Preserva o idioma:** O texto entra e sai no mesmo idioma.
- **Foco:** Apenas correções, sem alterar o tom ou estilo. Ideal para "passar a limpo" antes de enviar.

### 2. ✍️ Reformular 
Reescreve o texto para torná-lo mais profissional, claro e impactante.
- **Preserva o idioma original** (Inglês -> Inglês, Português -> Português).
- **Sem conversa fiada:** Remove saudações ("Prezado"), assinaturas e placeholders ("Nome do contato"), entregando apenas o texto puro e direto.
- **Fidelidade:** Mantém os fatos originais.

### 3. ✂️ Encurtar 
Gera versões concisas e diretas, removendo redundâncias sem perder a informação essencial.
- **Respeita o idioma original**.

### 4. 🇧🇷 Traduzir 
Traduz automaticamente qualquer texto selecionado para **Português (Brasil)** com alta precisão contextual.

### 5. 🔄 Converter 
Uma ferramenta de tradução dedicada e flexível.
- **Seleção:** Escolha entre dezenas de idiomas (Inglês, Espanhol, Francês, Alemão, Italiano, etc.).
- **Resultado:** O texto é convertido e o botão **Aceitar** substitui o texto original instantaneamente.

---

## 🛠️ Como Usar

### Atalho Global
Selecione qualquer texto em qualquer aplicativo e pressione:
# `Cmd + Option + K` (macOS)
# `Ctrl + Alt + K` (Windows)

### Interface & Fluxo
1.  **Visualização "Diff":** Veja o antes e depois com destaques coloridos (verde/vermelho).
2.  **Navegação:** Alterne rapidamente entre as abas.
3.  **Ações:**
    - **Aceitar:** Substitui o texto original instantaneamente.
    - **Copiar:** Copia o resultado para a área de transferência.

---

## 🪟 Stealth Mode (Comportamento)

O TextTool foi desenhado para não poluir seu ambiente:

1.  **Invisível na Dock:** O ícone do app **NUNCA** aparece na Dock. Essa é uma regra absoluta.
2.  **Bandeja (Tray Only):** O ícone "T" na barra de menus (macOS) ou na bandeja do sistema (Windows) é seu ponto de controle.
3.  **Minimizar:** O botão vermelho "X" apenas esconde a janela na bandeja, mantendo o app pronto para uso.

---

## 🔧 Instalação

### Pré-requisitos
- macOS (Sonoma, Ventura ou superior).
- Chave de API do Google Gemini ([Obter Chave Gratuita](https://aistudio.google.com/)).

### Passo a Passo
1.  Baixe a última versão na página de Releases.
2.  Arraste `TextTool.app` para a pasta `Applications`.
3.  Ao abrir, insira sua **API Key**.
4.  Conceda permissão de **Acessibilidade** (necessário para ler/escrever texto).

### Mac (Manual Setup - Dev/Source)
Se você estiver clonando o repositório ou instalando do zero (via código-fonte):

1.  **Instale o Node.js**: Use a versão LTS do [Node.js](https://nodejs.org/) ou instale via Homebrew: `brew install node`.
2.  **Instale as Dependências**:
    - Abra o Terminal na pasta do projeto.
    - Rode: `npm install`
3.  **Rode o App**:
    - Para rodar em modo Dev: `npm start`
    - Para gerar o `.app` final: `npm run make` (O arquivo será gerado na pasta `out/make`).
4.  **Permissões (Muito Importante)**:
    - O macOS bloqueará a automação de teclado/mouse inicialmente por segurança.
    - Ao rodar pela primeira vez (seja via Terminal ou o App compilado), vá em **Preferências do Sistema > Privacidade e Segurança > Acessibilidade** e conceda permissão ao **Terminal** (se estiver rodando dev) ou ao **TextTool.app**.
5.  **Troubleshooting**:
    - Se o app disser que está danificado ("App is damaged") após mover para Applications ou rodar o build, execute no terminal:
      `xattr -cr /Applications/TextTool.app` (ou o caminho onde estiver o app).

### Windows (Manual Setup)
Se você estiver copiando o projeto de um Mac para um Windows, siga estes passos para evitar erros:

1.  **Instale o Node.js**: Baixe e instale a versão LTS do [Node.js](https://nodejs.org/).
2.  **Copie a Pasta**:
    - Copie a pasta do projeto para o seu Windows.
    - **Importante:** Delete a pasta `node_modules` antes de copiar (ela contém arquivos específicos do Mac que quebram no Windows).
3.  **Instale as Dependências**:
    - Abra o **PowerShell** ou **CMD** dentro da pasta do projeto.
    - Rode: `npm install`
4.  **Rode o App**:
    - Para testar: `npm start`
    - Para criar o `.exe`: `npm run make`
5.  **Troubleshooting**:
    - Se der erro de "package.json not found", garanta que você está na pasta certa (use `ls` ou `dir` para ver se o arquivo `package.json` aparece).

### Configuração de Modelos (Inteligência)
O app utiliza uma estratégia de fallback inteligente para garantir *velocidade máxima*:

1.  `gemini-2.5-flash-lite` (Prioridade Máxima: Velocidade <1s) 🚀
2.  `gemini-flash-lite-latest` (Backup de velocidade)
3.  `gemini-2.5-flash` (Backup de robustez - padrão)
4.  `gemini-flash-latest` (Fallback padrão)
5.  `gemini-2.0-flash-lite` (Último recurso)

### Limites da API (Plano Gratuito)
- **Requisições por Minuto:** ~15.
- **Requisições por Dia:** ~1.500.
- **Caso atinja o limite:** O app avisará amigavelmente. Aguarde alguns instantes.

---

## 📦 Desenvolvimento

```bash
# Instalar
npm install

# Rodar (Dev)
npm start

# Compilar (.app)
npm run make
```

---

## 👤 Autor & Contato

Desenvolvido por **Gabriel Bonni**.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/gabrielbonni/)
[![Email](https://img.shields.io/badge/Email-D14836?style=for-the-badge&logo=gmail&logoColor=white)](mailto:gabriel.bonni@gmail.com)

---

## 📄 Licença

Distribuído sob a licença **MIT**. Veja o arquivo `LICENSE` para mais detalhes.
