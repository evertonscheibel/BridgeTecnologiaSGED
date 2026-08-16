# 🏢 Bridge Tecnologia — Sistema de Gestão Eletrônica de Documentos (SGED)

Plataforma corporativa de alta performance para Gestão Eletrônica de Documentos (SGED), integrando biometria, assinaturas digitais e fluxos de trabalho automatizados.

![Status](https://img.shields.io/badge/status-active-success.svg)
![NestJS](https://img.shields.io/badge/nestjs-%23E0234E.svg?style=flat&logo=nestjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-3982CE?style=flat&logo=Prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=flat&logo=docker&logoColor=white)

> Projeto de portfólio em evolução. O backend possui build e teste automatizados; a dívida de lint do frontend é mantida visível na CI até sua correção. Consulte [SECURITY.md](SECURITY.md) antes de tratar documentos ou dados reais.

## 🌟 Funcionalidades de Elite

- **📄 Gestão Documental Avançada**: Módulo `documentary` para organização, versionamento e arquivamento de documentos corporativos.
- **🧬 Integração Biométrica**: Suporte nativo para validação e segurança via biometria.
- **✍️ Assinatura Digital**: Módulo de assinaturas eletrônicas para validade jurídica e desburocratização.
- **👥 Gestão de Colaboradores**: Controle centralizado de funcionários e permissões.
- **☁️ Armazenamento Escalável**: Integração com MinIO (Object Storage) para gestão de grandes volumes de arquivos.
- **🐳 Infraestrutura Imutável**: Totalmente containerizado com Docker e Docker Compose para fácil deploy.

## 🛠️ Stack Tecnológica

- **Backend**: NestJS (Node.js) com TypeScript.
- **ORM**: Prisma para manipulação segura de dados.
- **Banco de Dados**: PostgreSQL 16 (via Docker).
- **Storage**: MinIO (S3 Compatible Storage).
- **Frontend**: React com TypeScript e Vite.
- **DevOps**: Docker, Docker Compose e scripts de automação em PowerShell.

## 📁 Estrutura do Projeto

- `/backend`: API NestJS robusta e escalável.
- `/web`: Interface administrativa moderna e responsiva.
- `/apps`: Módulos compartilhados e serviços auxiliares.
- `docker-compose.yml`: Orquestração de todos os serviços (DB, API, Web, Storage).

## 🚀 Como Iniciar

### Pré-requisitos
- Docker & Docker Compose
- Node.js 18+

### Passo a Passo

1. **Subir Infraestrutura (DB, Storage, API)**:
   ```bash
   docker-compose up -d
   ```

2. **Configurar Variáveis**:
   - Copie o `.env.example` para `.env` e ajuste as credenciais do banco e do MinIO.

3. **Rodar Migrations (Prisma)**:
   ```bash
   cd backend
   npx prisma migrate dev
   ```

4. **Iniciar Frontend**:
   ```bash
   cd web
   npm install
   npm run dev
   ```

## 🔐 Segurança

O sistema utiliza padrões modernos de segurança, incluindo:
- Autenticação via JWT.
- Criptografia de dados sensíveis.
- RBAC (Role-Based Access Control) por módulo.

---
Desenvolvido por **Everton Scheibel**
