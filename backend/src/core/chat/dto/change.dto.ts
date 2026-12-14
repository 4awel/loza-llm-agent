import { IsString, Matches, Length, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ChangeDto {
  @ApiProperty() @IsString() @Matches(/\S/) @Length(1, 100) after: string;
  @ApiPropertyOptional()
  @IsOptional()
  @Matches(/^LZ-[A-Z0-9-]{1,30}$/)
  code?: string;
}
