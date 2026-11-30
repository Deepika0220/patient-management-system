
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from './patient.entity.js';

@Injectable()
export class PatientsService {
  constructor(
    @InjectRepository(Patient)
    private repo: Repository<Patient>,
  ) {}

  create(data: Partial<Patient>) {
    return this.repo.save(this.repo.create(data));
  }

  findAll() {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: number) {
    const patient = await this.repo.findOneBy({ id });
    if (!patient) throw new NotFoundException('Patient not found');
    return patient;
  }

  async update(id: number, data: Partial<Patient>) {
    const patient = await this.findOne(id);
    return this.repo.save(Object.assign(patient, data));
  }

  async remove(id: number) {
    const patient = await this.findOne(id);
    await this.repo.remove(patient);
    return { message: 'Patient deleted successfully' };
  }
}
