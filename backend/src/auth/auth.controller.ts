import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() body: any) {
    const user = await this.authService.validateUser(body.email, body.password);
    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }
    return this.authService.login(user);
  }

  @Post('biometric-verify')
  async biometricVerify(@Body() body: { userId: string }) {
    // In a production environment, this would integrate with a real biometric engine
    // For now, it returns a simulated high-score match for demonstration
    return {
      success: true,
      score: 0.98,
      timestamp: new Date().toISOString(),
    };
  }
}
