import { IsString, IsOptional, IsBoolean, IsNumberString, IsUUID } from 'class-validator';

export class UpdateMenuItemDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumberString()
  @IsOptional()
  price?: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsUUID('4')
  @IsOptional()
  categoryId?: string;

  @IsBoolean()
  @IsOptional()
  available?: boolean;
}
