# Estuda Offline - App Mobile de Estudos sem Internet

![React Native](https://img.shields.io/badge/React%20Native-0.81-61DAFB?logo=react&logoColor=white)
![Expo](https://img.shields.io/badge/Expo%20SDK-54-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-local-003B57?logo=sqlite&logoColor=white)
![Offline](https://img.shields.io/badge/Offline-first-2E7D32)

Aplicativo mobile offline desenvolvido com React Native, Expo, TypeScript e SQLite, criado para estudantes consultarem, importarem e revisarem questões acadêmicas diretamente no celular, sem necessidade de internet, login ou backend.

## Sobre o projeto

O Estuda Offline é um app mobile focado em consulta e revisão de questões. Ele armazena os dados localmente no aparelho, permitindo estudar mesmo sem conexão com a internet.

O app foi pensado para dois fluxos principais:

- **Aluno:** consultar questões, buscar por conteúdo, favoritar, revisar depois e registrar acertos/erros.
- **Professor:** cadastrar/importar questões, organizar conteúdos e visualizar respostas imediatamente.

## Objetivo

Facilitar o estudo offline por meio de uma base local de questões que pode ser importada em JSON/CSV, cadastrada manualmente e pesquisada rapidamente pelo celular.

## Funcionalidades

- Consulta offline de questões
- Importação de arquivos JSON/CSV
- Cadastro manual de questões
- Busca offline por enunciado, disciplina, assunto e tags
- Normalização de texto para melhorar a busca
- Prevenção de questões duplicadas
- Favoritos
- Marcar para revisar depois
- Histórico de buscas
- Registro de acertos e erros
- Modo aluno
- Modo professor
- Exportação dos dados em JSON
- Tema claro/escuro
- Banco SQLite local
- Navegação mobile por abas e stack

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

## Prints do app

Ainda não há prints públicos adicionados ao repositório. Ao incluir imagens, use apenas dados fictícios e confira se não aparecem informações pessoais, institucionais ou privadas.

## Status do projeto

Projeto funcional em evolução, com foco em estudo offline, persistência local e organização de questões acadêmicas no celular.

## Próximas melhorias

- Adicionar prints públicos com dados fictícios
- Melhorar filtros por disciplina, assunto e tags
- Criar fluxo visual para estatísticas de desempenho
- Ampliar exportação/importação com validação mais detalhada
- Preparar build Android público com página de privacidade

## Aprendizados

Desenvolvi o Estuda Offline, aplicativo mobile em React Native, Expo e TypeScript para consulta de questões acadêmicas sem internet. Implementei armazenamento local com SQLite, importação de conteúdos via JSON/CSV, busca offline com normalização de texto, deduplicação de questões, histórico de buscas, modos professor/aluno, favoritos, revisão e exportação de dados. Estruturei o projeto com componentes reutilizáveis, navegação por abas e stack, tema claro/escuro e configuração de build Android com EAS.

## Observação de privacidade

Este repositório não deve incluir dados reais de alunos, instituições, PDFs privados, bases extraídas sem autorização ou arquivos de importação pessoais. Os exemplos públicos devem usar apenas dados fictícios ou demonstrativos.
