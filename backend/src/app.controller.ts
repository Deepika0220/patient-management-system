
import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getHello() {
    return {
      message: 'Patient Management System API is running successfully!',
      status: 'Success',
    };
  }
}
