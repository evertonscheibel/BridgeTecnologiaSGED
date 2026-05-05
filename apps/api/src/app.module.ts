import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { DocController } from './doc.controller';
import { SignatureController } from './signature.controller';
import { AuthService } from './auth.service';
import { UserService } from './user.service';
import { DocService } from './doc.service';
import { MinioService } from './minio.service';
import { BiometricService } from './biometric.service';
import { SignatureService } from './signature.service';
import { AuditService } from './audit.service';
import { PrismaService } from './prisma.service';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'bridge_doc_legal_secret_2026',
      signOptions: { expiresIn: '24h' },
    }),
  ],
  controllers: [AuthController, DocController, SignatureController],
  providers: [
    AuthService, 
    UserService, 
    DocService,
    MinioService,
    BiometricService,
    SignatureService,
    AuditService,
    PrismaService, 
    JwtStrategy,
  ],
})
export class AppModule {}
