<p align="center">
  <img src="./assets/readme-preview.svg" alt="Preview visual do Estuda Offline" width="100%" />
</p>

<h1 align="center">Estuda Offline - App Mobile de Estudos sem Internet</h1>

<p align="center">
  <img alt="React Native" src="https://img.shields.io/badge/React%20Native-0.81-61DAFB?style=for-the-badge&logo=react&logoColor=000" />
  <img alt="Expo" src="https://img.shields.io/badge/Expo%20SDK-54-000020?style=for-the-badge&logo=expo&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img alt="SQLite" src="https://img.shields.io/badge/SQLite-local-003B57?style=for-the-badge&logo=sqlite&logoColor=white" />
  <img alt="Offline" src="https://img.shields.io/badge/Offline-first-16a34a?style=for-the-badge" />
</p>

Aplicativo mobile offline desenvolvido com React Native, Expo, TypeScript e SQLite, criado para estudantes consultarem, importarem e revisarem questões acadêmicas diretamente no celular, sem necessidade de internet, login ou backend.

## Visão rápida

| Item | Detalhe |
| --- | --- |
| Tipo | Aplicativo mobile offline |
| Público | Estudantes e professores que precisam organizar questões |
| Dados | SQLite local no aparelho |
| Entrada | Importação JSON/CSV e cadastro manual |
| Validação | `npm run typecheck` |
| Execução | `npm install` e `npx expo start` |

## Sobre o projeto

O Estuda Offline é um app mobile focado em consulta e revisão de questões. Ele armazena os dados localmente no aparelho, permitindo estudar mesmo sem conexão com a internet.

O app foi pensado para dois fluxos principais:

- **Aluno:** consultar questões, buscar por conteúdo, favoritar, revisar depois e registrar acertos/erros.
- **Professor:** cadastrar/importar questões, organizar conteúdos e visualizar respostas imediatamente.

## Objetivo

Facilitar o estudo offline por meio de uma base local de questões que pode ser importada em JSON/CSV, cadastrada manualmente e pesquisada rapidamente pelo celular.

## Funcionalidades

| Estudo | Organização | Dados |
| --- | --- | --- |
| Consulta offline de questões | Favoritos | Banco SQLite local |
| Busca por enunciado, disciplina, assunto e tags | Marcar para revisar depois | Importação JSON/CSV |
| Modo aluno e modo professor | Histórico de buscas | Exportação em JSON |
| Registro de acertos e erros | Prevenção de duplicadas | Normalização de texto |

## Tecnologias utilizadas

| Área | Tecnologias |
| --- | --- |
| Mobile | React Native, Expo SDK 54, Expo Go |
| Linguagem | TypeScript, TSX |
| Dados | SQLite com `expo-sqlite`, SQL, JSON, CSV |
| Navegação | React Navigation, Bottom Tabs, Native Stack |
| Arquivos | `expo-document-picker`, `expo-file-system`, `expo-clipboard` |
| Interface | `lucide-react-native`, `expo-linear-gradient`, tema claro/escuro |
| Build | EAS Build |

## Arquitetura de pastas

```txt
src/
  components/   Componentes reutilizáveis da interface
  database/     Conexão SQLite, migrações e repositórios locais
  data/         Questões demonstrativas embarcadas no app
  navigation/   Tipos e navegação do aplicativo
  screens/      Telas principais do app
  services/     Importação, exportação, busca e normalização
  theme/        Cores, espaçamentos, tipografia e tema
  types/        Tipos TypeScript compartilhados
```

## Como rodar o projeto

Pré-requisitos:

- Node.js instalado
- Expo Go no celular, se quiser testar no aparelho

Instale as dependências:

```bash
npm install
```

Inicie o projeto:

```bash
npx expo start
```

Valide os tipos TypeScript:

```bash
npm run typecheck
```

Se existir configuração EAS ativa, gere build Android:

```bash
eas build -p android
```

## Scripts disponíveis

| Script | Descrição |
| --- | --- |
| `npm start` | Inicia o Expo |
| `npm run android` | Abre o app em Android |
| `npm run ios` | Abre o app em iOS |
| `npm run web` | Inicia a versão web do Expo |
| `npm run typecheck` | Executa validação TypeScript |
| `npm run build:apk` | Gera build Android de preview via EAS |
| `npm run build:android` | Gera build Android de produção via EAS |

## Como importar questões

O app aceita arquivos JSON e CSV com questões estruturadas. Após selecionar o arquivo na tela de importação, os dados são validados, normalizados e gravados no SQLite local.

Exemplo JSON:

```json
[
  {
    "discipline": "Programação em C",
    "subject": "Tipos de dados",
    "source": "Arquivo demo JSON",
    "statement": "Em C, qual tipo armazena números inteiros?",
    "alternatives": {
      "A": "float",
      "B": "char",
      "C": "int",
      "D": "double",
      "E": "void"
    },
    "correctAnswer": "C",
    "explanation": "O tipo int armazena valores inteiros.",
    "tags": ["C", "int", "inteiro"]
  }
]
```

Cabeçalho CSV aceito:

```csv
discipline,subject,source,statement,alternativeA,alternativeB,alternativeC,alternativeD,alternativeE,correctAnswer,explanation,notes,tags
```

Arquivos demonstrativos:

- `samples/questoes-demo.json`
- `samples/questoes-demo.csv`

## Demonstração visual

O preview no topo é um mockup público com dados fictícios, criado para demonstrar a proposta do app sem expor bases reais de questões.

## Status do projeto

Projeto funcional em evolução, com foco em estudo offline, persistência local e organização de questões acadêmicas no celular.

## Próximas melhorias

- Adicionar prints reais tratados com dados fictícios
- Melhorar filtros por disciplina, assunto e tags
- Criar fluxo visual para estatísticas de desempenho
- Ampliar exportação/importação com validação mais detalhada
- Preparar build Android público com página de privacidade

## Aprendizados

Desenvolvi o Estuda Offline, aplicativo mobile em React Native, Expo e TypeScript para consulta de questões acadêmicas sem internet. Implementei armazenamento local com SQLite, importação de conteúdos via JSON/CSV, busca offline com normalização de texto, deduplicação de questões, histórico de buscas, modos professor/aluno, favoritos, revisão e exportação de dados. Estruturei o projeto com componentes reutilizáveis, navegação por abas e stack, tema claro/escuro e configuração de build Android com EAS.

## Observação de privacidade

Este repositório não deve incluir dados reais de alunos, instituições, PDFs privados, bases extraídas sem autorização ou arquivos de importação pessoais. Os exemplos públicos devem usar apenas dados fictícios ou demonstrativos.
