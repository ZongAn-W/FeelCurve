import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { AuthController } from "./auth.controller";
import { AuthGuard } from "./auth.guard";
import { AuthService } from "./auth.service";
import { EmailCodeService } from "./email-code.service";
import { LoginThrottleService } from "./login-throttle";
import { MailService } from "./mail.service";

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const secret = config.get<string>("JWT_SECRET");
        if (!secret && process.env.NODE_ENV === "production") {
          throw new Error("JWT_SECRET must be set in production");
        }
        return {
          secret: secret || "feelcurve-local-dev-secret",
          signOptions: { expiresIn: 60 * 60 * 24 * 7 },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthGuard,
    LoginThrottleService,
    EmailCodeService,
    MailService,
  ],
  exports: [JwtModule, AuthGuard, LoginThrottleService],
})
export class AuthModule {}
