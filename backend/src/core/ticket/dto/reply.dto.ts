import { IsString, Matches, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ReplyDto {
  @ApiProperty() @IsString() @Matches(/\S/) @Length(1, 2000) text: string;
}
