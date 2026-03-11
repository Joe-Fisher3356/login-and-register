import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { type Request } from 'express';
import { Observable } from 'rxjs';
import { JwtPayload } from './interfaces';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class LoginGuard implements CanActivate {
  @Inject(JwtService)
  private jwtService: JwtService;

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request: Request = context.switchToHttp().getRequest();

    // 1. 获取 Header 并进行初步非空检查
    const authorization = request.header('authorization');
    if (!authorization) {
      throw new UnauthorizedException('未发现登录凭证');
    }

    // 2. 正确拆分 Bearer 和 Token
    // 使用解构赋值：parts[0] 是 'Bearer', parts[1] 是真正的 token 字符串
    const parts = authorization.split(' ');
    const bearer = parts[0];
    const token = parts[1];

    // 3. 逻辑校验：必须包含 Bearer 且 token 必须存在
    if (bearer !== 'Bearer' || !token) {
      throw new UnauthorizedException('登录token格式错误');
    }

    try {
      // 4. 验证真正的 token 字符串
      const info = this.jwtService.verify<JwtPayload>(token);

      // 5. 挂载到 request 上（配合上面的类型声明使用）
      request.user = info.user;

      return true;
    } catch (error) {
      // 这里的 error 可能是 TokenExpiredError 或 JsonWebTokenError
      throw new UnauthorizedException('登录token失效或解析错误');
    }
  }
}
