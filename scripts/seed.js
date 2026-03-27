// scripts/seed.js
const { neon } = require('@neondatabase/serverless');
const bcrypt = require('bcrypt')

async function main() {
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;

  if (!connectionString) {
    console.error('❌ 错误: 找不到 DATABASE_URL 环境变量');
    process.exit(1);
  }

  console.log('🔗 正在连接到 Neon 数据库...');
  const sql = neon(connectionString);

  try {
    // ==========================================
    // 1. 创建表 (根据 TypeScript 定义映射)
    // ==========================================
    
    // 创建 users 表
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL
      );
    `;
    console.log('✅ 表 "users" 准备就绪');

    // 创建 customers 表
    await sql`
      CREATE TABLE IF NOT EXISTS customers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        image_url VARCHAR(255)
      );
    `;
    console.log('✅ 表 "customers" 准备就绪');

    // 创建 invoices 表
    // 注意：status 使用 CHECK 约束来模拟 TypeScript 的 'pending' | 'paid'
    await sql`
      CREATE TABLE IF NOT EXISTS invoices (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
        amount BIGINT NOT NULL,
        date DATE NOT NULL,
        status VARCHAR(20) CHECK (status IN ('pending', 'paid')) NOT NULL
      );
    `;
    console.log('✅ 表 "invoices" 准备就绪');

    // 创建 revenue 表
    await sql`
      CREATE TABLE IF NOT EXISTS revenue (
        month VARCHAR(20) NOT NULL UNIQUE,
        revenue BIGINT NOT NULL
      );
    `;
    console.log('✅ 表 "revenue" 准备就绪');

    // ==========================================
    // 2. 清空旧数据 (可选，防止重复插入)
    // ==========================================
    console.log('🧹 正在清空旧数据...');
    // 注意顺序：先删除子表，再删除父表，或者使用 CASCADE
    await sql`TRUNCATE TABLE invoices, customers, users, revenue RESTART IDENTITY CASCADE;`;

    // ==========================================
    // 3. 插入模拟数据
    // ==========================================
    
    // --- 插入 Users ---
    // 密码通常是哈希过的，这里仅作演示
    const authSecret = process.env.AUTH_SECRET;

    const hashedPassword = await bcrypt.hash('password123', 12);
    const users = await sql`
      INSERT INTO users (name, email, password)
      VALUES 
        ('Lee Robinson', 'lee@vercel.com', ${hashedPassword}),
        ('Delba de Oliveira', 'delba@vercel.com', ${hashedPassword})
      RETURNING *;
    `;
    console.log(`🌱 插入了 ${users.length} 个用户`);

    // --- 插入 Customers ---
    const customers = await sql`
      INSERT INTO customers (name, email, image_url)
      VALUES 
        ('Evan You', 'evan@example.com', '/customers/evan.jpg'),
        ('Guillermo Rauch', 'rauchg@example.com', '/customers/guillermo.jpg'),
        ('Malcolm Teas', 'malcolm@example.com', '/customers/malcolm.jpg')
      RETURNING *;
    `;
    console.log(`🌱 插入了 ${customers.length} 个客户`);

    // 获取第一个客户的 ID 用于关联发票 (演示外键关系)

    // --- 插入 Invoices ---
    const invoices = await sql`
      INSERT INTO invoices (customer_id, amount, date, status)
      VALUES 
        (${customers[0].id}, 12000, '2023-10-05', 'paid'),
        (${customers[0].id}, 4500, '2023-11-12', 'pending'),
        (${customers[0].id}, 80000, '2023-12-20', 'paid'),
        
        (${customers[1].id}, 30000, '2023-10-15', 'paid'),
        (${customers[1].id}, 1500, '2023-11-01', 'pending'),
        (${customers[1].id}, 22000, '2023-12-10', 'paid'),
        
        (${customers[2].id}, 5000, '2023-10-25', 'pending'),
        (${customers[2].id}, 60000, '2023-11-30', 'paid'),
        (${customers[2].id}, 9500, '2023-12-05', 'paid')
      RETURNING *;
    `;
    console.log(`🌱 插入了 ${invoices.length} 张发票`);

    // --- 插入 Revenue ---
    const revenue = await sql`
      INSERT INTO revenue (month, revenue)
      VALUES 
        ('Jan', 28400),
        ('Feb', 32100),
        ('Mar', 29800),
        ('Apr', 35600),
        ('May', 31200),
        ('Jun', 38900),
        ('Jul', 41500),
        ('Aug', 37800),
        ('Sep', 43200),
        ('Oct', 39600),
        ('Nov', 45800),
        ('Dec', 52100)
      RETURNING *;
    `;
    console.log(`🌱 插入了 ${revenue.length} 条收入记录`);

    console.log('\n🎉 数据库填充完成！');
    console.table(users); // 简单展示一下结果

  } catch (error) {
    console.error('❌ Seed 脚本执行出错:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

main();