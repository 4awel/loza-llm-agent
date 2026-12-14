import { IsEmail, IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CredentialsDto {
  @ApiProperty() @IsEmail() @Length(3, 254) email: string;
  @ApiProperty({ format: 'password' })
  @IsString()
  @Length(8, 128)
  password: string;
}
