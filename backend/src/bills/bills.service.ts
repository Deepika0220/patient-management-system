
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Bill } from './bill.entity.js';
import { Patient } from '../patients/patient.entity.js';
import { CreateBillDto } from './dto/create-bill.dto.js';
import { UpdateBillDto } from './dto/update-bill.dto.js';

@Injectable()
export class BillsService {
  constructor(
    @InjectRepository(Bill)
    private billRepo: Repository<Bill>,

    @InjectRepository(Patient)
    private patientRepo: Repository<Patient>,
  ) {}

  async create(data: CreateBillDto) {
    const patient = await this.patientRepo.findOneBy({
      id: data.patientId,
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    const bill = this.billRepo.create({
      ...data,
      patient,
    });

    return this.billRepo.save(bill);
  }

  findAll() {
    return this.billRepo.find({
      relations: {
  patient: true,
},
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number) {
    const bill = await this.billRepo.findOne({
      where: { id },
      relations: {
  patient: true,
},
    });

    if (!bill) {
      throw new NotFoundException('Bill not found');
    }

    return bill;
  }

  async update(id: number, data: UpdateBillDto) {
    const bill = await this.findOne(id);
    Object.assign(bill, data);
    return this.billRepo.save(bill);
  }

  async remove(id: number) {
    const bill = await this.findOne(id);
    await this.billRepo.remove(bill);

    return {
      message: 'Bill deleted successfully',
    };
  }
}
