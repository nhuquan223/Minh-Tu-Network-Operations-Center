const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

const dialect = process.env.DB_DIALECT || 'postgres'; // Defaults to postgres for enterprise scalability
let sequelize;

if (dialect === 'sqlite') {
  const storagePath = process.env.DB_STORAGE || 'database.sqlite';
  const resolvedStorage = path.isAbsolute(storagePath)
    ? storagePath
    : path.resolve(__dirname, '..', storagePath);

  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: resolvedStorage,
    logging: false,
    define: {
      timestamps: true,
      underscored: true
    }
  });
  console.log(`[Database] Initialized SQLite fallback storage at: ${resolvedStorage}`);
} else {
  sequelize = new Sequelize(
    process.env.DB_NAME || 'minhtu_telecom',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASS || 'password',
    {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      dialect: dialect,
      logging: false,
      define: {
        timestamps: true,
        underscored: true
      },
      pool: {
        max: 20, // Increased max connections for analytics volume
        min: 2,
        acquire: 30000,
        idle: 10000
      },
      ...(process.env.DB_SSL === 'true' && {
        dialectOptions: {
          ssl: {
            require: true,
            rejectUnauthorized: false
          }
        }
      })
    }
  );
  console.log(`[Database] Initialized enterprise database using dialect: ${dialect}`);
}

module.exports = sequelize;
