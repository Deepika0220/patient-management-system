import {
  IsString,
  IsNotEmpty,
  IsEmail,
  MinLength,
  MaxLength,
  Matches,
} from 'class-validator';

export class RegisterDto {
  @IsString()
  @IsNotEmpty({ message: 'Name is required' })
  @MaxLength(100)
  @Matches(/^[A-Za-z][A-Za-z .'-]*$/, {
    message: 'Name must contain only letters and valid name characters',
  })
  name: string;

  @IsEmail({}, { message: 'Please enter a valid email address' })
  @MaxLength(150)
  email: string;

  @IsString()
  @MinLength(8, {
    message: 'Password must contain at least 8 characters',
  })
  @MaxLength(72)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/, {
    message:
      'Password must include uppercase, lowercase, number, and special character',
  })
  password: string;
}