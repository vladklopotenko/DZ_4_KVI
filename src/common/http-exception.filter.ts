import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
@Catch(HttpException)
export class HttpErrorFilter implements ExceptionFilter {
 catch(exception:HttpException,host:ArgumentsHost) {
  const ctx=host.switchToHttp(); const response=ctx.getResponse(); const request=ctx.getRequest();
  const body=exception.getResponse();
  const message=typeof body==='string'?body:(body as {message?:string|string[]}).message??exception.message;
  response.status(exception.getStatus()).json({statusCode:exception.getStatus(),message,path:request.originalUrl??request.url});
 }
}
