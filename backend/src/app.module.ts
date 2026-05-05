import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { PrismaService } from './prisma.service';
import { DocumentaryModule } from './documentary/documentary.module';
import { SignatureModule } from './signature/signature.module';
import { BiometricModule } from './biometric/biometric.module';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { UserService } from './users/user.service';
import { IntegrationModule } from './integration/integration.module';
import { JwtStrategy } from './auth/jwt.strategy';
import { EmployeeController } from './employees/employee.controller';
import { EmployeeService } from './employees/employee.service';
import { DepartmentController } from './employees/department.controller';
import { AuditController } from './common/audit.controller';
import { AuditService } from './common/audit.service';
import { HealthController } from './common/health.controller';
import { StorageService } from './common/storage.service';
import { UserModule } from './users/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PassportModule,
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: process.env.JWT_SECRET,
        signOptions: { expiresIn: (process.env.JWT_EXPIRATION || '24h') as any },
      }),
    }),
    DocumentaryModule,
    SignatureModule,
    BiometricModule,
    IntegrationModule,
    UserModule,
  ],
  controllers: [AuthController, EmployeeController, DepartmentController, AuditController, HealthController],
  providers: [PrismaService, AuthService, JwtStrategy, EmployeeService, AuditService, StorageService],
  exports: [PrismaService],
})
export class AppModule {}
