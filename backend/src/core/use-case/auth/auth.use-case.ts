import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { SupportRepository } from '@/core/repositories/abstracts/support.repository';
import { ProfileTransformer } from '@/core/transformers/profile.transformer';
import type { Profile } from '@/core/user/types/profile';
import type { AuthSession } from '@/core/auth/types/auth-session';
const derive = promisify(scrypt);
const digest = (token: string) =>
  createHash('sha256').update(token).digest('hex');
@Injectable()
export class AuthUseCase {
  constructor(private repo: SupportRepository) {}
  session(token: string) {
    return this.repo.session(digest(token));
  }
  logout(token: string) {
    return this.repo.logout(digest(token));
  }
  async register(email: string, raw: string, name: string) {
    const salt = randomBytes(16).toString('hex');
    const hash = (await derive(raw, salt, 64)) as Buffer;
    const user = await this.repo.register(
      email.toLowerCase(),
      salt + ':' + hash.toString('hex'),
      name.trim(),
    );
    return this.start(user);
  }
  async login(email: string, raw: string) {
    const user = await this.repo.byEmail(email.toLowerCase());
    await this.verify(raw, user?.password);
    return this.start(user!);
  }
  async requestEmail(user: Profile, raw: string, email: string) {
    const account = await this.repo.byEmail(user.email);
    if (!account || account.id !== user.id) throw new UnauthorizedException();
    await this.verify(raw, account.password);
    const token = randomBytes(32).toString('hex');
    await this.repo.startEmail(
      user.id,
      email.toLowerCase(),
      digest(token),
      new Date(Date.now() + 3600000),
    );
    return { link: '/email#' + token };
  }
  async confirmEmail(userId: string, token: string) {
    if (!(await this.repo.confirmEmail(userId, digest(token))))
      throw new UnauthorizedException('Ссылка истекла или уже использована.');
  }
  private async verify(raw: string, stored?: string) {
    const [salt, hash] = stored?.split(':') ?? ['missing', '00'.repeat(64)];
    const candidate = (await derive(raw, salt, 64)) as Buffer;
    if (!timingSafeEqual(candidate, Buffer.from(hash, 'hex')) || !stored)
      throw new UnauthorizedException('Проверьте почту и пароль');
  }
  private async start(user: Profile): Promise<AuthSession> {
    const token = randomBytes(32).toString('hex');
    await this.repo.saveSession(
      user.id,
      digest(token),
      new Date(Date.now() + 86400000),
    );
    return { token, user: ProfileTransformer.toResponse(user) };
  }
}
