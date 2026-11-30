
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Bill } from './bill.entity.js';
import { Patient } from '../patients/patient.entity.js';

import { BillsController } from './bills.controller.js';
import { BillsService } from './bills.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Bill, Patient]),
  ],
  controllers: [BillsController],
  providers: [BillsService],
})
export class BillsModule {}
