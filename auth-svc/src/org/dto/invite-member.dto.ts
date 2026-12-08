import { IsEmail, IsIn, MaxLength } from "class-validator";
import { Transform } from 'class-transformer';

export class InviteMemberDto {
	@Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
	@IsEmail()
	@MaxLength(254)
	email!: string;

	@IsIn(['Admin', 'Analyst', 'Viewer'])
	role!: 'Admin'| 'Analyst'| 'Viewer'
}
