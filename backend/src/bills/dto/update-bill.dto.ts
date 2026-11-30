
import {
  IsOptional,
  IsPositive,
  IsString,
  IsEnum,
  IsDateString,
} from 'class-validator';

import { BillStatus } from '../bill.entity.js';

export class UpdateBillDto {
  @IsOptional()
  @IsPositive()
  amount?: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(BillStatus)
  status?: BillStatus;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
