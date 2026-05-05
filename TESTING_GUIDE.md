# BridgeDoc Legal — Guia de Testes para Homologação

## Pré-requisitos

```bash
# 1. Docker (PostgreSQL + MinIO)
docker compose up -d

# 2. Backend
cd backend
npm install
npx prisma db push
npx prisma db seed
npm run start:dev   # http://localhost:3000

# 3. Frontend
cd web
npm install
npm run dev          # http://localhost:3001
```

---

## Credenciais de Acesso

| Perfil | E-mail | Senha |
|---|---|---|
| **Admin** | admin@bridgedoc.com.br | admin |
| **RH** | maria.rh@bridgedoc.com.br | admin |
| **SESMT** | carlos.sesmt@bridgedoc.com.br | admin |
| **Ambulatório** | ana.ambulatorio@bridgedoc.com.br | admin |
| **Jurídico** | roberto.juridico@bridgedoc.com.br | admin |
| **Gestor** | fernando.gestor@bridgedoc.com.br | admin |

## PINs dos Colaboradores (para Kiosk)

| Colaborador | Matrícula | PIN |
|---|---|---|
| João Pedro Santos | MAT-001 | 1234 |
| Ana Clara Oliveira | MAT-002 | 5678 |
| Carlos Eduardo Lima | MAT-003 | 9012 |
| Mariana Ferreira Costa | MAT-004 | 3456 |
| Rafael Augusto Silva | MAT-005 | 7890 |

---

## Checklist de Teste Ponta a Ponta

### 1. Login e Autenticação
- [ ] Acessar http://localhost:3001/login
- [ ] Login com `admin@bridgedoc.com.br` / `admin`
- [ ] Verificar redirecionamento para Dashboard
- [ ] Verificar nome e perfil na Sidebar

### 2. Cadastro de Colaborador
- [ ] Navegar para "Colaboradores" na Sidebar
- [ ] Clicar "Novo Colaborador"
- [ ] Preencher: nome, CPF, matrícula, departamento, PIN
- [ ] Verificar que aparece na listagem

### 3. Upload de Documento
- [ ] Navegar para "Documentos"
- [ ] Clicar "Upload Documento"
- [ ] Selecionar colaborador, tipo documental e arquivo PDF
- [ ] Verificar que aparece na lista com status "Pendente"

### 4. Envio para Assinatura (via Kiosk)
- [ ] Na lista de documentos, clicar "Assinar" em um documento pendente
- [ ] Verificar tela do Kiosk com dados do colaborador e documento
- [ ] Clicar "Prosseguir para Assinatura"

### 5. Assinatura por PIN
- [ ] Digitar o PIN do colaborador (ex: 1234 para MAT-001)
- [ ] Verificar tela de sucesso com hash de evidência
- [ ] Clicar "Fechar Terminal"
- [ ] Verificar que o documento agora tem status "Assinado"

### 6. Consulta de Auditoria
- [ ] Navegar para "Auditoria" na Sidebar
- [ ] Verificar que os logs de UPLOAD e CONFIRM_SIGNATURE estão presentes

### 7. Sensibilidade Documental
- [ ] Fazer upload de documento tipo "Termo de Responsabilidade" (nível 4 - crítico-jurídico)
- [ ] Fazer logout e login como `fernando.gestor@bridgedoc.com.br` (Gestor)
- [ ] Verificar que documentos de nível 4 NÃO aparecem na lista do Gestor

---

## Checklist de Permissões RBAC

### Testes de Acesso Positivo (deve funcionar)
- [ ] Admin: todas as operações
- [ ] RH: cadastrar colaborador, upload de documento
- [ ] SESMT: upload de documento
- [ ] Ambulatório: upload de documento

### Testes de Acesso Negativo (deve bloquear com 403)
- [ ] Gestor: tentar criar colaborador via API → 403
- [ ] Jurídico: tentar upload de documento via API → 403
- [ ] SESMT: tentar criar tipo documental via API → 403

**Teste via curl:**
```bash
# Obter token
TOKEN=$(curl -s http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"fernando.gestor@bridgedoc.com.br","password":"admin"}' \
  | jq -r '.access_token')

# Tentar criar colaborador (deve retornar 403)
curl -s -o /dev/null -w "%{http_code}" \
  http://localhost:3000/employees \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"fullName":"Teste","cpf":"999.999.999-99","registration":"MAT-999","departmentId":"xxx"}'
```

---

## Classificação de Sensibilidade

| Nível | Label | Quem pode ver |
|---|---|---|
| 1 - Administrativo | Ficha de Registro | Todos |
| 2 - Funcional | Ficha de EPI, OS NR-01 | Admin, RH, SESMT, Ambulatório, Gestor |
| 3 - Sensível | ASOs | Admin, RH, SESMT, Ambulatório, Jurídico |
| 4 - Crítico-Jurídico | Termos, Acordos | Admin, Jurídico |
