# Exclusiva Pratas 925 - E-commerce

Um e-commerce moderno e minimalista desenvolvido com React, TypeScript, Tailwind CSS e Supabase.

## 🚀 Tecnologias

- **Frontend:** React 18, Vite, TypeScript
- **Estilização:** Tailwind CSS, Lucide React (Ícones)
- **Backend/DB:** Supabase (PostgreSQL, Auth, Storage)
- **Gerenciamento de Estado:** Zustand
- **Formulários:** React Hook Form + Zod

## 🛠️ Pré-requisitos

Antes de começar, certifique-se de ter instalado:
- Node.js (v18 ou superior)
- NPM ou Yarn

## 📦 Instalação

1. Clone o repositório:
```bash
git clone https://github.com/seu-usuario/exclusiva-pratas.git
cd exclusiva-pratas
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as Variáveis de Ambiente:
Crie um arquivo `.env` na raiz do projeto copiando o exemplo:

```bash
cp .env.example .env
```

Preencha com suas chaves do Supabase:
```env
VITE_SUPABASE_URL=sua_url_aqui
VITE_SUPABASE_ANON_KEY=sua_chave_anon_aqui
```

## 🏃‍♂️ Rodando Localmente

Para iniciar o servidor de desenvolvimento:

```bash
npm run dev
```

O app estará disponível em `http://localhost:5173`.

## 🏗️ Build de Produção

Para gerar a versão otimizada para deploy:

```bash
npm run build
```

Os arquivos serão gerados na pasta `dist/`.

## 🔐 Contas de Acesso (Teste)

O sistema de login verifica as credenciais diretamente no Supabase Auth.
Para criar o primeiro admin, você deve desativar o cadastro público no Supabase e criar o usuário manualmente via painel ou SQL.

## 📝 Estrutura do Banco de Dados

O script de criação das tabelas e políticas de segurança (RLS) encontra-se no arquivo `database.sql`. Execute-o no SQL Editor do Supabase para configurar seu projeto.

---
Desenvolvido com ❤️ por Exclusiva Pratas.
