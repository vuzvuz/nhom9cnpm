const crypto = require("crypto");
const pool = require("../config/database");
const AppError = require("../utils/AppError");
const { validateResidentFields } = require("../utils/residentValidation");

const SELECT = `
  SELECT r.id,
         r.household_id AS householdId,
         r.full_name AS fullName,
         DATE_FORMAT(r.birth_date, '%Y-%m-%d') AS birthDate,
         COALESCE(r.national_id, '') AS nationalId,
         r.relationship,
         CASE (
           SELECT rr.type
           FROM residency_records rr
           WHERE rr.resident_id = r.id
           ORDER BY rr.created_at DESC, rr.id DESC
           LIMIT 1
         )
           WHEN 'temporary' THEN 'Tạm trú'
           WHEN 'absent' THEN 'Tạm vắng'
           ELSE 'Thường trú'
         END AS residencyStatus
  FROM residents r
`;

async function validate(body) {
  const input = body ?? {};
  const householdId = String(input.householdId ?? "").trim();
  const { fields, values } = validateResidentFields(input);

  if (!householdId) {
    fields.householdId = "Hộ gia đình là bắt buộc";
  } else {
    const [rows] = await pool.query("SELECT 1 FROM households WHERE id = ?", [householdId]);
    if (!rows.length) fields.householdId = "Hộ gia đình không tồn tại";
  }

  if (Object.keys(fields).length) {
    throw new AppError(422, "Dữ liệu không hợp lệ", fields);
  }
  return { householdId, ...values };
}

async function list(householdId) {
  const id = String(householdId ?? "").trim();
  if (!id) {
    const [rows] = await pool.query(`${SELECT} ORDER BY r.created_at DESC`);
    return rows;
  }
  const [rows] = await pool.query(
    `${SELECT} WHERE r.household_id = ? ORDER BY r.created_at DESC`,
    [id]
  );
  return rows;
}

async function create(body) {
  const d = await validate(body);
  const id = crypto.randomUUID();
  await pool.query(
    `INSERT INTO residents (id, household_id, full_name, birth_date, national_id, relationship)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, d.householdId, d.fullName, d.birthDate, d.nationalId || null, d.relationship]
  );
  const [rows] = await pool.query(`${SELECT} WHERE r.id = ?`, [id]);
  return rows[0];
}

async function update(id, body) {
  const [exists] = await pool.query("SELECT 1 FROM residents WHERE id = ?", [id]);
  if (!exists.length) throw new AppError(404, "Không tìm thấy nhân khẩu");

  const d = await validate(body);
  await pool.query(
    `UPDATE residents
     SET household_id = ?, full_name = ?, birth_date = ?, national_id = ?, relationship = ?
     WHERE id = ?`,
    [d.householdId, d.fullName, d.birthDate, d.nationalId || null, d.relationship, id]
  );
  const [rows] = await pool.query(`${SELECT} WHERE r.id = ?`, [id]);
  return rows[0];
}

module.exports = { list, create, update };
