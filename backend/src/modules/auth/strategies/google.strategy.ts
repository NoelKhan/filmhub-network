import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback, Profile } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService
  ) {
    super({
      clientID: configService.getOrThrow<string>('oauth.google.clientId'),
      clientSecret: configService.getOrThrow<string>('oauth.google.clientSecret'),
      callbackURL: configService.getOrThrow<string>('oauth.google.callbackURL'),
      scope: ['email', 'profile'],
    });
  }

  async validate(accessToken: string, refreshToken: string, profile: Profile, done: VerifyCallback) {
    try {
      const { emails, displayName, photos, id } = profile;
      const email = emails?.[0]?.value;
      const picture = photos?.[0]?.value;

      const user = await this.authService.validateGoogleUser({
        id,
        email,
        displayName,
        picture,
      });

      done(null, user);
    } catch (error) {
      done(error as Error, undefined);
    }
  }
}
