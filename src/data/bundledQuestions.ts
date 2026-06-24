import { QuestionInput } from '../types/Question';

export const bundledQuestions: QuestionInput[] = [
  {
    title: 'Tipo inteiro em JavaScript',
    discipline: 'Lógica de programação',
    subject: 'Tipos e variáveis',
    source: 'Pacote demonstrativo público',
    statement:
      'Em JavaScript, qual palavra-chave permite declarar uma variável cujo valor pode ser alterado depois?',
    alternatives: {
      A: 'const',
      B: 'let',
      C: 'return',
      D: 'class',
      E: 'import',
    },
    correctAnswer: 'B',
    explanation:
      'A palavra-chave let declara uma variável com escopo de bloco que pode receber novo valor.',
    notes: 'Questão fictícia criada para demonstração pública.',
    tags: ['javascript', 'variaveis', 'logica'],
    id: 'public_seed_001',
  },
  {
    title: 'Consulta local em SQLite',
    discipline: 'Banco de dados',
    subject: 'SQLite',
    source: 'Pacote demonstrativo público',
    statement:
      'Qual comando SQL é usado para consultar registros armazenados em uma tabela?',
    alternatives: {
      A: 'SELECT',
      B: 'INSERT',
      C: 'DELETE',
      D: 'DROP',
      E: 'ALTER',
    },
    correctAnswer: 'A',
    explanation:
      'O comando SELECT recupera dados de uma ou mais tabelas em um banco relacional.',
    notes: 'Questão fictícia criada para demonstração pública.',
    tags: ['sql', 'sqlite', 'consulta'],
    id: 'public_seed_002',
  },
  {
    title: 'Componente em React Native',
    discipline: 'Desenvolvimento mobile',
    subject: 'React Native',
    source: 'Pacote demonstrativo público',
    statement:
      'Em React Native, qual conceito é usado para criar partes reutilizáveis da interface?',
    alternatives: {
      A: 'Migration',
      B: 'Component',
      C: 'Schema',
      D: 'Query',
      E: 'Bundle',
    },
    correctAnswer: 'B',
    explanation:
      'Componentes permitem dividir a interface em partes reutilizáveis e combináveis.',
    notes: 'Questão fictícia criada para demonstração pública.',
    tags: ['react-native', 'componentes', 'mobile'],
    id: 'public_seed_003',
  },
];
