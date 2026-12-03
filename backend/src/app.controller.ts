import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getStatus() {
    return { message: 'Backend NestJS si PostgreSQL sunt pornite!' };
  }
}
