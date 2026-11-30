import {
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  Max,
  IsIn,
  Matches,
  IsOptional,
  IsEmail,
  MaxLength,
} from 'class-validator';

export class CreatePatientDto {
  @IsString()
  @IsNotEmpty({ message: 'Patient name is required' })
  @MaxLength(100)
  @Matches(/^[A-Za-z][A-Za-z .'-]*$/, {
    message: 'Name must contain only letters and valid name characters',
  })
  fullName: string;

  @IsInt({ message: 'Age must be a whole number' })
  @Min(1, { message: 'Age must be at least 1' })
  @Max(120, { message: 'Age cannot be greater than 120' })
  age: number;

  @IsString()
  @IsIn(['Male', 'Female', 'Other'], {
    message: 'Gender must be Male, Female, or Other',
  })
  gender: string;

  @IsString()
  @Matches(/^[6-9][0-9]{9}$/, {
    message: 'Phone must be a valid 10-digit Indian mobile number',
  })
  phone: string;

  @IsOptional()
  @IsEmail({}, { message: 'Please enter a valid email address' })
  @MaxLength(150)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(250)
  address?: string;
}