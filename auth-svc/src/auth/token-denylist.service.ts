import { Injectable } from '@nestjs/common';
import Redis from 'ioredis'
import { createHash } from 'crypto';

@Injectable()
export class TokenDenylist {
	private readonly redis = new Redis({
		host: process.env.REDIS_HOST ?? "redis",
		port: Number(process.env.REDIS_PORT ?? 6379),
	});
	private keyOf(token: string): string {
		return `denylist:${createHash("sha256").update(token).digest("hex")}`;
	}
	private  revokedKeyOf(userId: string): string {
		return `revoked:${userId}`;
	}
	private attemptsKeyOf(token: string): string {
		return `2fa_attempts:${createHash("sha256").update(token).digest("hex")}`;
	}
	
	async add(token: string, exp: number): Promise<void> {
		const ttl = Math.ceil(exp - Date.now() / 1000);
		if (ttl <= 0) { return ; } 
		const key = this.keyOf(token);
		await this.redis.set(key, "1", "EX", ttl);
	}

	async claimOnce(token: string, exp: number): Promise<boolean> {
		const ttl = Math.ceil(exp - Date.now() / 1000);
		if (ttl <= 0) { return false; }
		const result = await this.redis.set(this.keyOf(token), "1", "EX", ttl, "NX");
		return result === "OK";
	}

	async has(token: string): Promise<boolean> {
		const key = this.keyOf(token);
		const found =  await this.redis.exists(key);
		return found === 1;
	}

	async  revokeUser(userId: string): Promise<void> {
		const revKey = this.revokedKeyOf(userId);
		await this.redis.set(revKey, Date.now(), "EX", 3600);
	}

	async isRevoked(payload: { sub: string; iat: number; iat_ms?: number }): Promise<boolean> {
		const value = await this.redis.get(this.revokedKeyOf(payload.sub));
		if (value === null) { return false; }
		const stored = Number(value);
		const revokedAtMs = stored < 1e12 ? stored * 1000 + 999 : stored;
		const issuedAtMs = typeof payload.iat_ms === "number" ? payload.iat_ms : payload.iat * 1000;
		return issuedAtMs <= revokedAtMs;
	}

	async countFailedAttempt(token: string, exp: number): Promise<number> {
		const ttl = Math.ceil(exp - Date.now() / 1000);
		if (ttl <= 0) { return Infinity; }
		const key = this.attemptsKeyOf(token);
		const count = await this.redis.incr(key);
		if (count === 1) { await this.redis.expire(key, ttl); }
		return count;
	}
}
