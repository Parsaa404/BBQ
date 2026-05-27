import { IsNotEmpty, IsString, IsOptional, IsBoolean, IsNumberString, IsUUID } from 'class-validator';

export class CreateMenuItemDto {
  @IsString({ message: 'Item name must be a string' })
  @IsNotEmpty({ message: 'Item name is required' })
  name: string;

  @IsString({ message: 'Description must be a string' })
  @IsNotEmpty({ message: 'Description is required' })
  description: string;

  @IsNumberString({}, { message: 'Price must be a valid numeric value' })
  @IsNotEmpty({ message: 'Price is required' })
  price: string; // Transmitted as string to preserve decimals easily

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsUUID('4', { message: 'Category ID must be a valid UUID' })
  @IsNotEmpty({ message: 'Category ID is required' })
  categoryId: string;

  @IsBoolean({ message: 'Available status must be a boolean' })
  @IsOptional()
  available?: boolean;
}
