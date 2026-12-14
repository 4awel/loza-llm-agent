import { IsString, Length, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CredentialsDto } from '@/core/auth/dto/credentials.dto';

export class RegisterDto extends CredentialsDto {
  @ApiProperty() @IsString() @Matches(/\S/) @Length(1, 100) name: string;
}
