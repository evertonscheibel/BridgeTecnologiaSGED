import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed completo...\n');

  // ── 1. Perfis ──
  const profiles = [
    { name: 'Admin', description: 'Administrador do sistema com acesso total' },
    { name: 'RH', description: 'Recursos Humanos - Gestão de documentos de funcionários' },
    { name: 'SESMT', description: 'Serviços Especializados em Engenharia de Segurança e Medicina do Trabalho' },
    { name: 'Ambulatório', description: 'Atendimento médico e gestão de exames ocupacionais' },
    { name: 'Jurídico', description: 'Consultoria e auditoria jurídica de documentos' },
    { name: 'Gestor', description: 'Gestores de área com acesso a documentos de sua equipe' },
  ];

  const profileMap: Record<string, string> = {};
  for (const p of profiles) {
    const profile = await prisma.profile.upsert({
      where: { name: p.name },
      update: {},
      create: p,
    });
    profileMap[p.name] = profile.id;
  }
  console.log('✅ Perfis criados:', Object.keys(profileMap).join(', '));

  // ── 2. Usuários ──
  const hash = await bcrypt.hash('admin', 10);
  const users = [
    { name: 'Administrador', email: 'admin@bridgedoc.com.br', profileName: 'Admin' },
    { name: 'Maria Silva', email: 'maria.rh@bridgedoc.com.br', profileName: 'RH' },
    { name: 'Carlos Segurança', email: 'carlos.sesmt@bridgedoc.com.br', profileName: 'SESMT' },
    { name: 'Dra. Ana Souza', email: 'ana.ambulatorio@bridgedoc.com.br', profileName: 'Ambulatório' },
    { name: 'Dr. Roberto Lima', email: 'roberto.juridico@bridgedoc.com.br', profileName: 'Jurídico' },
    { name: 'Fernando Costa', email: 'fernando.gestor@bridgedoc.com.br', profileName: 'Gestor' },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: { passwordHash: hash },
      create: {
        name: u.name,
        email: u.email,
        passwordHash: hash,
        profileId: profileMap[u.profileName],
      },
    });
  }
  console.log('✅ Usuários criados (senha para todos: admin)');

  // ── 3. Departamentos ──
  const departments = [
    'Produção Industrial',
    'Manutenção',
    'Logística',
    'Administrativo',
    'Qualidade',
  ];

  const deptMap: Record<string, string> = {};
  for (const name of departments) {
    const dept = await prisma.department.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    deptMap[name] = dept.id;
  }
  console.log('✅ Departamentos criados:', departments.join(', '));

  // ── 4. Colaboradores ──
  const employees = [
    { fullName: 'João Pedro Santos', cpf: '111.222.333-44', registration: 'MAT-001', departmentId: deptMap['Produção Industrial'], pin: '1234' },
    { fullName: 'Ana Clara Oliveira', cpf: '222.333.444-55', registration: 'MAT-002', departmentId: deptMap['Manutenção'], pin: '5678' },
    { fullName: 'Carlos Eduardo Lima', cpf: '333.444.555-66', registration: 'MAT-003', departmentId: deptMap['Logística'], pin: '9012' },
    { fullName: 'Mariana Ferreira Costa', cpf: '444.555.666-77', registration: 'MAT-004', departmentId: deptMap['Administrativo'], pin: '3456' },
    { fullName: 'Rafael Augusto Silva', cpf: '555.666.777-88', registration: 'MAT-005', departmentId: deptMap['Qualidade'], pin: '7890' },
  ];

  const empMap: Record<string, string> = {};
  for (const e of employees) {
    const emp = await prisma.employee.upsert({
      where: { cpf: e.cpf },
      update: {},
      create: e,
    });
    empMap[e.registration] = emp.id;
  }
  console.log('✅ Colaboradores criados:', employees.map(e => e.fullName).join(', '));

  // ── 5. Tipos Documentais (com sensibilidade) ──
  const docTypes = [
    { name: 'Ficha de Registro', category: 'RH', sensitivityLevel: 1, signatureLevel: 1, retentionYears: 10 },
    { name: 'Ficha de EPI', category: 'SESMT', sensitivityLevel: 2, signatureLevel: 1, retentionYears: 5 },
    { name: 'Ordem de Serviço (NR-01)', category: 'SESMT', sensitivityLevel: 2, signatureLevel: 1, retentionYears: 20 },
    { name: 'ASO - Admissional', category: 'Ambulatório', sensitivityLevel: 3, signatureLevel: 2, retentionYears: 20 },
    { name: 'ASO - Periódico', category: 'Ambulatório', sensitivityLevel: 3, signatureLevel: 2, retentionYears: 20 },
    { name: 'ASO - Demissional', category: 'Ambulatório', sensitivityLevel: 3, signatureLevel: 2, retentionYears: 20 },
    { name: 'Termo de Responsabilidade', category: 'Jurídico', sensitivityLevel: 4, signatureLevel: 2, retentionYears: 30 },
    { name: 'Acordo Trabalhista', category: 'Jurídico', sensitivityLevel: 4, signatureLevel: 2, retentionYears: 30 },
  ];

  const dtMap: Record<string, string> = {};
  for (const dt of docTypes) {
    const docType = await prisma.documentType.upsert({
      where: { name: dt.name },
      update: { sensitivityLevel: dt.sensitivityLevel },
      create: dt,
    });
    dtMap[dt.name] = docType.id;
  }
  console.log('✅ Tipos documentais criados com níveis de sensibilidade');

  // ── 6. Dispositivos (Kiosk / iDFace) ──
  const devices = [
    { name: 'Totem Portaria A', serial: 'IDFACE-001', type: 'IDFACE', location: 'Portaria Principal', ip: '192.168.1.50' },
    { name: 'Totem Refeitório', serial: 'IDFACE-002', type: 'IDFACE', location: 'Refeitório Industrial', ip: '192.168.1.51' },
  ];

  for (const d of devices) {
    await prisma.device.upsert({
      where: { serial: d.serial },
      update: {},
      create: d,
    });
  }
  console.log('✅ Dispositivos criados');

  console.log('\n🎉 Seed completo! Todos os dados foram inseridos.');
  console.log('\n📋 Credenciais de acesso (todos com senha "admin"):');
  for (const u of users) {
    console.log(`   ${u.profileName.padEnd(12)} → ${u.email}`);
  }
  console.log('\n📋 PINs dos colaboradores (para uso no Kiosk):');
  for (const e of employees) {
    console.log(`   ${e.fullName.padEnd(25)} → PIN: ${e.pin}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
