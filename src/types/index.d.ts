import { JwtPayload } from '../interfaces'; // 确保路径指向你的接口文件

declare global {
  namespace Express {
    // 这里的接口会与 Express 原有的 Request 接口合并
    interface Request {
      user?: JwtPayload['user'];
    }
  }
}
