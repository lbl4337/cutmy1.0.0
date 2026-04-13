const mysql = require('mysql2');

// ============================================
// ✅ 已填入你的 Aiven 真实信息
// ============================================
const pool = mysql.createPool({
  host: 'mysql-5456f0d-cutmy.l.aivencloud.com',
  port: 11636,
  user: 'avnadmin',
  password: 'AVNS_ePlD8mFxi4r3Jjk-xV_',
  database: 'defaultdb',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ssl: { rejectUnauthorized: false }
});

// ============================================
// 🆕 自动建表（表不存在就创建）
// ============================================
const createTableSQL = `
  CREATE TABLE IF NOT EXISTS work_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    client VARCHAR(255) NOT NULL,
    req TEXT,
    total DECIMAL(10,2),
    paid DECIMAL(10,2),
    paidStatus VARCHAR(50),
    prodStatus VARCHAR(50),
    board VARCHAR(255),
    address TEXT,
    contact VARCHAR(100),
    note TEXT,
    date DATE,
    delivery DATE
  )
`;

pool.query(createTableSQL, (err) => {
  if (err) {
    console.error('建表失败:', err);
  } else {
    console.log('✅ work_records 表已就绪');
  }
});

// ============================================
// 处理 POST 请求：保存一条工作记录
// ============================================
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: '只支持 POST 请求' })
    };
  }

  try {
    const data = JSON.parse(event.body);

    const sql = `
      INSERT INTO work_records 
      (client, req, total, paid, paidStatus, prodStatus, board, address, contact, note, date, delivery) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      data.client,
      data.req || null,
      data.total,
      data.paid || 0,
      data.paidStatus || '未收',
      data.prodStatus || '未完成',
      data.board || null,
      data.address || null,
      data.contact || null,
      data.note || null,
      data.date,
      data.delivery || null
    ];

    const result = await new Promise((resolve, reject) => {
      pool.query(sql, values, (error, results) => {
        if (error) reject(error);
        else resolve(results);
      });
    });

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        message: '记录已保存',
        id: result.insertId
      })
    };

  } catch (error) {
    console.error('保存失败:', error);
    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({ error: '保存失败，请稍后重试' })
    };
  }
};