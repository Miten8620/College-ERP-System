import db from "../config/db.js";

export const setToken = async (email, token) => {
  let connection;
  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    const [user] = await connection.execute(
      "SELECT id FROM users WHERE email = ?",
      [email],
    );
    if (user.length === 0) return false;

    const userId = user[0].id;

    await connection.execute(
      "DELETE FROM password_reset_tokens WHERE user_id = ?",
      [userId],
    );

    await connection.execute(
      "INSERT INTO password_reset_tokens (user_id, token) VALUES (?, ?)",
      [userId, token],
    );

    await connection.commit();
    return true;
  } catch (err) {
    if (connection) await connection.rollback();
    throw err;
  } finally {
    if (connection) connection.release();
  }
};

export const isTokenValid = async (token) => {
  const sql = `SELECT * FROM password_reset_tokens WHERE token = ? AND used = 0 AND expires_at > NOW()`;
  const [result] = await db.execute(sql, [token]);
  return result.length > 0;
};

export const updatePassword = async (token, hashedPassword) => {
  let connection;
  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    const [tokenData] = await connection.execute(
      "SELECT user_id FROM password_reset_tokens WHERE token = ?",
      [token],
    );
    const userId = tokenData[0].user_id;

    await connection.execute("UPDATE users SET password = ? WHERE id = ?", [
      hashedPassword,
      userId,
    ]);

    await connection.execute(
      "UPDATE password_reset_tokens SET used = 1 WHERE token = ?",
      [token],
    );

    await connection.commit();
    return true;
  } catch (err) {
    if (connection) await connection.rollback();
    return false;
  } finally {
    if (connection) connection.release();
  }
};
