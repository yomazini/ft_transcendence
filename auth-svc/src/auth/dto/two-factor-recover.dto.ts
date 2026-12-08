import { IsJWT, IsString, Matches } from 'class-validator';

export class RecoverTwoFactorDto {
	@IsString()
	@IsJWT()
	two_factor_token!: string;

	@IsString()
	@Matches(/^[A-Za-z0-9]{5}-?[A-Za-z0-9]{5}$/, { message: 'recovery_code must look like XXXXX-XXXXX' })
	recovery_code!: string;
}
