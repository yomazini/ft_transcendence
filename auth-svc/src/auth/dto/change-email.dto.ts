import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator'
import { Transform } from 'class-transformer';

export class ChangeEmailDto {
	@Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
	@IsEmail()
	@MaxLength(254)
	new_email!: string;

	@IsString()
	@IsNotEmpty()
	@MaxLength(128)
	password!: string;
}
