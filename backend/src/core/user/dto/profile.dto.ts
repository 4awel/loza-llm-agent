import { ApiProperty } from '@nestjs/swagger';
export class ProfileDto {
  @ApiProperty() id: string;
  @ApiProperty() email: string;
  @ApiProperty() name: string;
  @ApiProperty() manager: boolean;
}
