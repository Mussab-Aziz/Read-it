import { Pool } from 'pg';
import { User, CreateUserDTO } from '../../domain/entities/User';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import pool from '../../../../shared/database/config';

export class UserRepository implements IUserRepository {
  constructor(private db: Pool = pool) {}

  async create(userData: CreateUserDTO): Promise<User> {
    const query = `
      INSERT INTO users (name, email, phone, pen_name, password_hash, role)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const values = [
      userData.name,
      userData.email,
      userData.phone || null,
      userData.pen_name || null,
      userData.password,
      userData.role,
    ];

    const result = await this.db.query<User>(query, values);
    return result.rows[0];
  }

  async findByEmail(email: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await this.db.query<User>(query, [email]);
    return result.rows[0] || null;
  }

  async findById(userId: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE user_id = $1';
    const result = await this.db.query<User>(query, [userId]);
    return result.rows[0] || null;
  }

  async findByPhone(phone: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE phone = $1';
    const result = await this.db.query<User>(query, [phone]);
    return result.rows[0] || null;
  }

  async updatePassword(userId: string, hashedPassword: string): Promise<void> {
    const query = `
      UPDATE users 
      SET password_hash = $1, updated_at = NOW() 
      WHERE user_id = $2
    `;
    await this.db.query(query, [hashedPassword, userId]);
  }

  async addUserGenres(userId: string, genreIds: number[]): Promise<void> {
    if (genreIds.length === 0) return;

    // Delete existing genres for this user
    await this.db.query('DELETE FROM user_genres WHERE user_id = $1', [userId]);

    // Insert new genres
    const values = genreIds.map((genreId, index) => 
      `($1, $${index + 2})`
    ).join(', ');

    const query = `
      INSERT INTO user_genres (user_id, genre_id) 
      VALUES ${values}
      ON CONFLICT (user_id, genre_id) DO NOTHING
    `;

    await this.db.query(query, [userId, ...genreIds]);
  }

  async getUserGenres(userId: string): Promise<number[]> {
    const query = 'SELECT genre_id FROM user_genres WHERE user_id = $1';
    const result = await this.db.query<{ genre_id: number }>(query, [userId]);
    return result.rows.map(row => row.genre_id);
  }

  async savePasswordResetToken(userId: string, token: string, expiry: Date): Promise<void> {
    const query = `
      UPDATE users 
      SET reset_token = $1, reset_token_expiry = $2, updated_at = NOW() 
      WHERE user_id = $3
    `;
    console.log('💾 Saving reset token:', token, 'for user:', userId, 'expiry:', expiry);
    await this.db.query(query, [token, expiry, userId]);
    
    // Verify it was saved
    const verifyQuery = 'SELECT reset_token, reset_token_expiry FROM users WHERE user_id = $1';
    const result = await this.db.query(verifyQuery, [userId]);
    console.log('✅ Verified saved token:', result.rows[0]);
  }

  async findByPasswordResetToken(token: string): Promise<User | null> {
    const query = `
      SELECT * FROM users 
      WHERE reset_token = $1 
      AND reset_token_expiry > NOW()
    `;
    console.log('🔍 Searching for token:', token);
    const result = await this.db.query<User>(query, [token]);
    console.log('🔍 Query result rows:', result.rows.length);
    
    if (result.rows.length > 0) {
      console.log('✅ Found user with token:', result.rows[0].email);
      console.log('🕐 Token expiry:', result.rows[0].reset_token_expiry);
      console.log('🕐 Current time (DB):', new Date());
    } else {
      // Check if token exists at all (ignoring expiry)
      const checkQuery = 'SELECT email, reset_token, reset_token_expiry FROM users WHERE reset_token = $1';
      const checkResult = await this.db.query(checkQuery, [token]);
      console.log('🔍 Token exists (ignoring expiry):', checkResult.rows.length > 0);
      if (checkResult.rows.length > 0) {
        console.log('⚠️ Token found but expired or issue:', checkResult.rows[0]);
      }
    }
    
    return result.rows[0] || null;
  }

  async clearPasswordResetToken(userId: string): Promise<void> {
    const query = `
      UPDATE users 
      SET reset_token = NULL, reset_token_expiry = NULL, updated_at = NOW() 
      WHERE user_id = $1
    `;
    await this.db.query(query, [userId]);
  }

  async deactivateAccount(userId: string): Promise<void> {
    const query = `
      UPDATE users 
      SET is_active = FALSE, updated_at = NOW() 
      WHERE user_id = $1
    `;
    await this.db.query(query, [userId]);
  }

  async deleteAccount(userId: string): Promise<void> {
    // Delete user and all related data (CASCADE will handle related tables)
    const query = 'DELETE FROM users WHERE user_id = $1';
    await this.db.query(query, [userId]);
  }

  async reactivateAccount(userId: string): Promise<void> {
    const query = `
      UPDATE users 
      SET is_active = TRUE, updated_at = NOW() 
      WHERE user_id = $1
    `;
    await this.db.query(query, [userId]);
  }

  async updateProfile(userId: string, updates: { name?: string; phone?: string; pen_name?: string }): Promise<User> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (updates.name !== undefined) {
      fields.push(`name = $${paramCount++}`);
      values.push(updates.name);
    }

    if (updates.phone !== undefined) {
      fields.push(`phone = $${paramCount++}`);
      values.push(updates.phone || null);
    }

    if (updates.pen_name !== undefined) {
      fields.push(`pen_name = $${paramCount++}`);
      values.push(updates.pen_name || null);
    }

    fields.push(`updated_at = NOW()`);
    values.push(userId);

    const query = `
      UPDATE users 
      SET ${fields.join(', ')}
      WHERE user_id = $${paramCount}
      RETURNING *
    `;

    const result = await this.db.query<User>(query, values);
    return result.rows[0];
  }

  async updateProfileImage(userId: string, imageUrl: string): Promise<void> {
    const query = `
      UPDATE users 
      SET profile_image_url = $1, updated_at = NOW() 
      WHERE user_id = $2
    `;
    await this.db.query(query, [imageUrl, userId]);
  }

  async findByPenName(penName: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE pen_name = $1';
    const result = await this.db.query<User>(query, [penName]);
    return result.rows[0] || null;
  }

  async updateRole(userId: string, role: 'reader' | 'author'): Promise<void> {
    const query = `
      UPDATE users 
      SET role = $1, updated_at = NOW() 
      WHERE user_id = $2
    `;
    await this.db.query(query, [role, userId]);
  }

  async updateRoleAndPenName(userId: string, role: 'reader' | 'author', penName: string): Promise<void> {
    const query = `
      UPDATE users 
      SET role = $1, pen_name = $2, updated_at = NOW() 
      WHERE user_id = $3
    `;
    await this.db.query(query, [role, penName, userId]);
  }

  async createSocialUser(userData: {
    name: string;
    email: string;
    phone?: string;
    pen_name?: string;
    role: 'reader' | 'author';
    auth_provider: 'google' | 'facebook';
    provider_user_id: string;
    profile_image_url_provider?: string;
  }): Promise<User> {
    const query = `
      INSERT INTO users (
        name, 
        email, 
        phone, 
        pen_name, 
        role, 
        auth_provider, 
        provider_user_id, 
        profile_image_url_provider,
        password_hash
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NULL)
      RETURNING *
    `;

    const values = [
      userData.name,
      userData.email,
      userData.phone || null,
      userData.pen_name || null,
      userData.role,
      userData.auth_provider,
      userData.provider_user_id,
      userData.profile_image_url_provider || null,
    ];

    const result = await this.db.query<User>(query, values);
    return result.rows[0];
  }

  async findByProviderUserId(provider: string, providerUserId: string): Promise<User | null> {
    const query = `
      SELECT * FROM users 
      WHERE auth_provider = $1 AND provider_user_id = $2
    `;
    const result = await this.db.query<User>(query, [provider, providerUserId]);
    return result.rows[0] || null;
  }
}
