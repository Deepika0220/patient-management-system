
import {
  IsInt,
  IsPositive,
  IsString,
  IsOptional,
  IsDateString,
} from 'class-validator';

export class CreateBillDto {
  @IsInt()
  @IsPositive()
  patientId: number;

  @IsPositive()
  amount: number;

  @IsString()
  description: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
