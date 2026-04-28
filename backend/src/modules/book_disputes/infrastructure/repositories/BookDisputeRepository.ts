import pool from '../../../../shared/database/config';

export class BookDisputeRepository {
  // ─── Create a dispute report ───────────────────────────────────────────────

  async createDispute(data: {
    book_id: string;
    reporter_id: string;
    reason: string;
    description: string;
  }) {
    const result = await pool.query(
      `INSERT INTO book_dispute_reports (book_id, reporter_id, reason, description)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [data.book_id, data.reporter_id, data.reason, data.description]
    );
    return result.rows[0];
  }

  // ─── Get dispute by id (with book + reporter info) ─────────────────────────

  async getDisputeById(disputeId: string) {
    const result = await pool.query(
      `SELECT d.*,
              b.title AS book_title, b.author_name AS book_author, b.cover_image_url,
              u.name AS reporter_name, u.email AS reporter_email
       FROM book_dispute_reports d
       LEFT JOIN books b ON d.book_id = b.book_id
       LEFT JOIN users u ON d.reporter_id = u.user_id
       WHERE d.dispute_id = $1`,
      [disputeId]
    );
    return result.rows[0] || null;
  }

  // ─── Get disputes by reporter ──────────────────────────────────────────────

  async getDisputesByReporter(reporterId: string, page: number, limit: number) {
    const offset = (page - 1) * limit;
    const [dataResult, countResult] = await Promise.all([
      pool.query(
        `SELECT d.dispute_id, d.reason, d.status, d.created_at, d.updated_at,
                b.title AS book_title, b.cover_image_url
         FROM book_dispute_reports d
         LEFT JOIN books b ON d.book_id = b.book_id
         WHERE d.reporter_id = $1
         ORDER BY d.created_at DESC
         LIMIT $2 OFFSET $3`,
        [reporterId, limit, offset]
      ),
      pool.query(
        `SELECT COUNT(*) AS total FROM book_dispute_reports WHERE reporter_id = $1`,
        [reporterId]
      ),
    ]);
    return {
      disputes: dataResult.rows,
      total: parseInt(countResult.rows[0].total, 10),
      page,
      limit,
      totalPages: Math.ceil(parseInt(countResult.rows[0].total, 10) / limit),
    };
  }

  // ─── Messages ──────────────────────────────────────────────────────────────

  async addMessage(data: {
    dispute_id: string;
    sender_type: 'user' | 'admin';
    sender_id: string | null;
    message: string;
    attachment_url?: string | null;
    attachment_name?: string | null;
  }) {
    const result = await pool.query(
      `INSERT INTO book_dispute_messages
         (dispute_id, sender_type, sender_id, message, attachment_url, attachment_name)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        data.dispute_id,
        data.sender_type,
        data.sender_id,
        data.message,
        data.attachment_url ?? null,
        data.attachment_name ?? null,
      ]
    );
    // bump updated_at on dispute
    await pool.query(
      `UPDATE book_dispute_reports SET updated_at = NOW() WHERE dispute_id = $1`,
      [data.dispute_id]
    );
    return result.rows[0];
  }

  async getMessages(disputeId: string) {
    const result = await pool.query(
      `SELECT m.*, u.name AS sender_name
       FROM book_dispute_messages m
       LEFT JOIN users u ON m.sender_id = u.user_id
       WHERE m.dispute_id = $1
       ORDER BY m.created_at ASC`,
      [disputeId]
    );
    return result.rows;
  }

  // ─── Status check helpers ──────────────────────────────────────────────────

  async isReporterOwner(disputeId: string, reporterId: string): Promise<boolean> {
    const result = await pool.query(
      `SELECT 1 FROM book_dispute_reports WHERE dispute_id = $1 AND reporter_id = $2`,
      [disputeId, reporterId]
    );
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // ─── Admin: list all disputes ──────────────────────────────────────────────

  async getAllDisputes(page: number, limit: number, status: string) {
    const offset = (page - 1) * limit;
    const params: (string | number)[] = [];
    let whereClause = 'WHERE 1=1';

    if (status && status !== 'all') {
      params.push(status);
      whereClause += ` AND d.status = $${params.length}`;
    }

    params.push(limit, offset);
    const dataQuery = `
      SELECT d.dispute_id, d.reason, d.status, d.created_at, d.updated_at,
             b.title AS book_title, b.book_id,
             u.name AS reporter_name, u.email AS reporter_email
      FROM book_dispute_reports d
      LEFT JOIN books b ON d.book_id = b.book_id
      LEFT JOIN users u ON d.reporter_id = u.user_id
      ${whereClause}
      ORDER BY d.created_at DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

    const countParams = params.slice(0, params.length - 2);
    const countQuery = `SELECT COUNT(*) AS total FROM book_dispute_reports d ${whereClause}`;

    const client = await pool.connect();
    try {
      const [dataResult, countResult] = await Promise.all([
        client.query(dataQuery, params),
        client.query(countQuery, countParams),
      ]);
      return {
        disputes: dataResult.rows,
        total: parseInt(countResult.rows[0].total, 10),
        page,
        limit,
        totalPages: Math.ceil(parseInt(countResult.rows[0].total, 10) / limit),
      };
    } finally {
      client.release();
    }
  }

  // ─── Admin: update status ──────────────────────────────────────────────────

  async updateDisputeStatus(disputeId: string, status: string, adminNote?: string) {
    const result = await pool.query(
      `UPDATE book_dispute_reports
       SET status = $1, admin_note = COALESCE($2, admin_note), updated_at = NOW()
       WHERE dispute_id = $3
       RETURNING *`,
      [status, adminNote ?? null, disputeId]
    );
    return result.rows[0] || null;
  }
}
