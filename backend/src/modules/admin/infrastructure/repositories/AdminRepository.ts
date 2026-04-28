import pool from '../../../../shared/database/config';

export class AdminRepository {
  // ─── Dashboard Stats ───────────────────────────────────────────────────────

  async getDashboardStats() {
    const client = await pool.connect();
    try {
      const [
        usersResult,
        booksResult,
        ordersResult,
        revenueResult,
        shortsResult,
        summariesResult,
        communitiesResult,
        recentUsersResult,
        recentBooksResult,
      ] = await Promise.all([
        client.query(`
          SELECT
            COUNT(*)                                                      AS total,
            COUNT(*) FILTER (WHERE is_active = true)                      AS active,
            COUNT(*) FILTER (WHERE role = 'reader')                       AS readers,
            COUNT(*) FILTER (WHERE role = 'author')                       AS authors,
            COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days') AS new_this_week
          FROM users
          WHERE email != 'library@readit.com'
        `),
        client.query(`
          SELECT
            COUNT(*)                                                        AS total,
            COUNT(*) FILTER (WHERE is_published = true)                    AS published,
            COUNT(*) FILTER (WHERE pricing_type = 'free')                  AS free_books,
            COUNT(*) FILTER (WHERE pricing_type = 'paid')                  AS paid_books,
            COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days') AS new_this_week
          FROM books
        `),
        client.query(`
          SELECT
            COUNT(*)                                                          AS total,
            COUNT(*) FILTER (WHERE payment_status = 'completed')             AS completed,
            COUNT(*) FILTER (WHERE payment_status = 'pending')               AS pending,
            COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') AS last_30_days
          FROM orders
        `),
        client.query(`
          SELECT
            COALESCE(SUM(total_amount) FILTER (WHERE payment_status = 'completed'), 0) AS total_revenue,
            COALESCE(SUM(total_amount) FILTER (WHERE payment_status = 'completed' AND created_at >= NOW() - INTERVAL '30 days'), 0) AS last_30_days
          FROM orders
        `),
        client.query(`SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE is_active = true) AS active FROM shorts`),
        client.query(`SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE is_active = true) AS active FROM summaries`),
        client.query(`SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE is_active = true) AS active FROM communities`),
        client.query(`
          SELECT user_id, name, email, role, created_at, is_active
          FROM users
          WHERE email != 'library@readit.com'
          ORDER BY created_at DESC
          LIMIT 5
        `),
        client.query(`
          SELECT b.book_id, b.title, b.author_name, b.pricing_type, b.is_published, b.created_at
          FROM books b
          ORDER BY b.created_at DESC
          LIMIT 5
        `),
      ]);

      return {
        users: usersResult.rows[0],
        books: booksResult.rows[0],
        orders: ordersResult.rows[0],
        revenue: revenueResult.rows[0],
        shorts: shortsResult.rows[0],
        summaries: summariesResult.rows[0],
        communities: communitiesResult.rows[0],
        recentUsers: recentUsersResult.rows,
        recentBooks: recentBooksResult.rows,
      };
    } finally {
      client.release();
    }
  }

  // ─── Users ─────────────────────────────────────────────────────────────────

  async getUsers(page: number, limit: number, search: string, role: string) {
    const offset = (page - 1) * limit;
    const params: (string | number)[] = [];
    let whereClause = `WHERE email != 'library@readit.com'`;

    if (search) {
      params.push(`%${search}%`);
      whereClause += ` AND (name ILIKE $${params.length} OR email ILIKE $${params.length})`;
    }
    if (role && role !== 'all') {
      params.push(role);
      whereClause += ` AND role = $${params.length}`;
    }

    params.push(limit, offset);
    const dataQuery = `
      SELECT user_id, name, email, phone, pen_name, role, is_active, auth_provider, created_at, updated_at
      FROM users
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

    const countParams = params.slice(0, params.length - 2);
    const countQuery = `SELECT COUNT(*) AS total FROM users ${whereClause}`;

    const client = await pool.connect();
    try {
      const [dataResult, countResult] = await Promise.all([
        client.query(dataQuery, params),
        client.query(countQuery, countParams),
      ]);
      return {
        users: dataResult.rows,
        total: parseInt(countResult.rows[0].total, 10),
        page,
        limit,
        totalPages: Math.ceil(parseInt(countResult.rows[0].total, 10) / limit),
      };
    } finally {
      client.release();
    }
  }

  async getUserById(userId: string) {
    const client = await pool.connect();
    try {
      const [userResult, booksResult, ordersResult, libraryResult] = await Promise.all([
        client.query(
          `SELECT user_id, name, email, phone, pen_name, profile_image_url, role, is_active, auth_provider, created_at, updated_at
           FROM users WHERE user_id = $1`,
          [userId]
        ),
        client.query(
          `SELECT book_id, title, pricing_type, is_published, created_at FROM books WHERE author_id = $1 ORDER BY created_at DESC`,
          [userId]
        ),
        client.query(
          `SELECT o.order_id, o.total_amount, o.payment_status, o.created_at
           FROM orders o WHERE o.user_id = $1 ORDER BY o.created_at DESC LIMIT 10`,
          [userId]
        ),
        client.query(
          `SELECT COUNT(*) AS count FROM user_library WHERE user_id = $1`,
          [userId]
        ),
      ]);

      if (!userResult.rows[0]) return null;

      return {
        user: userResult.rows[0],
        books: booksResult.rows,
        recentOrders: ordersResult.rows,
        libraryCount: parseInt(libraryResult.rows[0].count, 10),
      };
    } finally {
      client.release();
    }
  }

  async toggleUserStatus(userId: string, isActive: boolean) {
    const result = await pool.query(
      `UPDATE users SET is_active = $1, updated_at = NOW() WHERE user_id = $2 RETURNING user_id, name, is_active`,
      [isActive, userId]
    );
    return result.rows[0];
  }

  async deleteUser(userId: string) {
    const result = await pool.query(
      `DELETE FROM users WHERE user_id = $1 RETURNING user_id`,
      [userId]
    );
    return result.rows[0];
  }

  // ─── Books ─────────────────────────────────────────────────────────────────

  async getBooks(page: number, limit: number, search: string, pricingType: string, isPublished: string) {
    const offset = (page - 1) * limit;
    const params: (string | number | boolean)[] = [];
    let whereClause = 'WHERE 1=1';

    if (search) {
      params.push(`%${search}%`);
      whereClause += ` AND (b.title ILIKE $${params.length} OR b.author_name ILIKE $${params.length})`;
    }
    if (pricingType && pricingType !== 'all') {
      params.push(pricingType);
      whereClause += ` AND b.pricing_type = $${params.length}`;
    }
    if (isPublished !== undefined && isPublished !== 'all') {
      params.push(isPublished === 'true');
      whereClause += ` AND b.is_published = $${params.length}`;
    }

    params.push(limit, offset);
    const dataQuery = `
      SELECT b.book_id, b.title, b.author_name, b.pricing_type, b.selling_price,
             b.is_published, b.is_reader_upload, b.cover_image_url, b.created_at,
             u.name AS uploader_name, u.email AS uploader_email
      FROM books b
      LEFT JOIN users u ON b.author_id = u.user_id
      ${whereClause}
      ORDER BY b.created_at DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

    const countParams = params.slice(0, params.length - 2);
    const countQuery = `SELECT COUNT(*) AS total FROM books b ${whereClause}`;

    const client = await pool.connect();
    try {
      const [dataResult, countResult] = await Promise.all([
        client.query(dataQuery, params),
        client.query(countQuery, countParams),
      ]);
      return {
        books: dataResult.rows,
        total: parseInt(countResult.rows[0].total, 10),
        page,
        limit,
        totalPages: Math.ceil(parseInt(countResult.rows[0].total, 10) / limit),
      };
    } finally {
      client.release();
    }
  }

  async toggleBookPublish(bookId: string, isPublished: boolean) {
    const result = await pool.query(
      `UPDATE books SET is_published = $1, updated_at = NOW() WHERE book_id = $2 RETURNING book_id, title, is_published`,
      [isPublished, bookId]
    );
    return result.rows[0];
  }

  async deleteBook(bookId: string) {
    const result = await pool.query(
      `DELETE FROM books WHERE book_id = $1 RETURNING book_id`,
      [bookId]
    );
    return result.rows[0];
  }

  // ─── Orders ────────────────────────────────────────────────────────────────

  async getOrders(page: number, limit: number, status: string) {
    const offset = (page - 1) * limit;
    const params: (string | number)[] = [];
    let whereClause = 'WHERE 1=1';

    if (status && status !== 'all') {
      params.push(status);
      whereClause += ` AND o.payment_status = $${params.length}`;
    }

    params.push(limit, offset);
    const dataQuery = `
      SELECT o.order_id, o.total_amount, o.payment_status, o.payment_method, o.created_at,
             u.name AS user_name, u.email AS user_email
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.user_id
      ${whereClause}
      ORDER BY o.created_at DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

    const countParams = params.slice(0, params.length - 2);
    const countQuery = `SELECT COUNT(*) AS total FROM orders o ${whereClause}`;

    const client = await pool.connect();
    try {
      const [dataResult, countResult] = await Promise.all([
        client.query(dataQuery, params),
        client.query(countQuery, countParams),
      ]);
      return {
        orders: dataResult.rows,
        total: parseInt(countResult.rows[0].total, 10),
        page,
        limit,
        totalPages: Math.ceil(parseInt(countResult.rows[0].total, 10) / limit),
      };
    } finally {
      client.release();
    }
  }

  // ─── Shorts ────────────────────────────────────────────────────────────────

  async getShorts(page: number, limit: number) {
    const offset = (page - 1) * limit;
    const client = await pool.connect();
    try {
      const [dataResult, countResult] = await Promise.all([
        client.query(
          `SELECT s.short_id, s.quote_text, s.likes_count, s.comments_count,
                  s.is_active, s.created_at,
                  u.name AS author_name, u.email AS author_email,
                  b.title AS book_title, s.custom_book_title
           FROM shorts s
           LEFT JOIN users u ON s.user_id = u.user_id
           LEFT JOIN books b ON s.book_id = b.book_id
           ORDER BY s.created_at DESC
           LIMIT $1 OFFSET $2`,
          [limit, offset]
        ),
        client.query(`SELECT COUNT(*) AS total FROM shorts`),
      ]);
      return {
        shorts: dataResult.rows,
        total: parseInt(countResult.rows[0].total, 10),
        page,
        limit,
        totalPages: Math.ceil(parseInt(countResult.rows[0].total, 10) / limit),
      };
    } finally {
      client.release();
    }
  }

  async toggleShortStatus(shortId: string, isActive: boolean) {
    const result = await pool.query(
      `UPDATE shorts SET is_active = $1, updated_at = NOW() WHERE short_id = $2 RETURNING short_id, is_active`,
      [isActive, shortId]
    );
    return result.rows[0];
  }

  // ─── Summaries ─────────────────────────────────────────────────────────────

  async getSummaries(page: number, limit: number) {
    const offset = (page - 1) * limit;
    const client = await pool.connect();
    try {
      const [dataResult, countResult] = await Promise.all([
        client.query(
          `SELECT s.summary_id, s.is_active, s.created_at,
                  u.name AS author_name, u.email AS author_email,
                  b.title AS book_title, s.custom_book_title,
                  (SELECT COUNT(*) FROM summary_pages sp WHERE sp.summary_id = s.summary_id) AS page_count
           FROM summaries s
           LEFT JOIN users u ON s.user_id = u.user_id
           LEFT JOIN books b ON s.book_id = b.book_id
           ORDER BY s.created_at DESC
           LIMIT $1 OFFSET $2`,
          [limit, offset]
        ),
        client.query(`SELECT COUNT(*) AS total FROM summaries`),
      ]);
      return {
        summaries: dataResult.rows,
        total: parseInt(countResult.rows[0].total, 10),
        page,
        limit,
        totalPages: Math.ceil(parseInt(countResult.rows[0].total, 10) / limit),
      };
    } finally {
      client.release();
    }
  }

  // ─── Communities ───────────────────────────────────────────────────────────

  async getCommunities(page: number, limit: number) {
    const offset = (page - 1) * limit;
    const client = await pool.connect();
    try {
      const [dataResult, countResult] = await Promise.all([
        client.query(
          `SELECT c.community_id, c.name, c.member_count, c.is_private,
                  c.is_active, c.created_at,
                  u.name AS owner_name, u.email AS owner_email,
                  b.title AS book_title
           FROM communities c
           LEFT JOIN users u ON c.owner_id = u.user_id
           LEFT JOIN books b ON c.book_id = b.book_id
           ORDER BY c.created_at DESC
           LIMIT $1 OFFSET $2`,
          [limit, offset]
        ),
        client.query(`SELECT COUNT(*) AS total FROM communities`),
      ]);
      return {
        communities: dataResult.rows,
        total: parseInt(countResult.rows[0].total, 10),
        page,
        limit,
        totalPages: Math.ceil(parseInt(countResult.rows[0].total, 10) / limit),
      };
    } finally {
      client.release();
    }
  }

  // ─── Reports ───────────────────────────────────────────────────────────────

  async getReports(page: number, limit: number, status: string) {
    const offset = (page - 1) * limit;
    const params: (string | number)[] = [];
    let whereClause = 'WHERE 1=1';

    if (status && status !== 'all') {
      params.push(status);
      whereClause += ` AND r.status = $${params.length}`;
    }

    params.push(limit, offset);
    const dataQuery = `
      SELECT r.report_id, r.reason, r.description, r.status, r.created_at,
             reporter.name AS reporter_name, reporter.email AS reporter_email,
             cp.title AS post_title, cp.body AS post_body,
             c.name AS community_name
      FROM community_post_reports r
      LEFT JOIN users reporter ON r.reported_by = reporter.user_id
      LEFT JOIN community_posts cp ON r.post_id = cp.post_id
      LEFT JOIN communities c ON r.community_id = c.community_id
      ${whereClause}
      ORDER BY r.created_at DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

    const countParams = params.slice(0, params.length - 2);
    const countQuery = `SELECT COUNT(*) AS total FROM community_post_reports r ${whereClause}`;

    const client = await pool.connect();
    try {
      const [dataResult, countResult] = await Promise.all([
        client.query(dataQuery, params),
        client.query(countQuery, countParams),
      ]);
      return {
        reports: dataResult.rows,
        total: parseInt(countResult.rows[0].total, 10),
        page,
        limit,
        totalPages: Math.ceil(parseInt(countResult.rows[0].total, 10) / limit),
      };
    } finally {
      client.release();
    }
  }

  async updateReportStatus(reportId: string, status: string) {
    const result = await pool.query(
      `UPDATE community_post_reports SET status = $1, updated_at = NOW() WHERE report_id = $2 RETURNING report_id, status`,
      [status, reportId]
    );
    return result.rows[0];
  }

  // ─── Admin Activity Log ────────────────────────────────────────────────────

  async logAdminAction(action: string, targetType: string, targetId: string, details: string) {
    await pool.query(
      `INSERT INTO admin_activity_logs (action, target_type, target_id, details) VALUES ($1, $2, $3, $4)`,
      [action, targetType, targetId, details]
    );
  }
}
