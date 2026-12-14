import { IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class DecisionDto {
  @ApiProperty() @IsBoolean() confirm: boolean;
}
