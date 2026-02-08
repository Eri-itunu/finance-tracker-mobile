import * as SQLite from 'expo-sqlite';

// Open the database
export const db = SQLite.openDatabaseSync('fintrack.db');

export const initDatabase = () => {
  try {
    db.execSync(`
      PRAGMA journal_mode = WAL;
      
      -- Users table (for local user info cache)
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY NOT NULL,
        email TEXT UNIQUE NOT NULL,
        first_name TEXT,
        last_name TEXT,
        password TEXT, -- Optional, mostly for auth token storage context
        created_at TEXT,
        synced INTEGER DEFAULT 0,
        default_currency TEXT DEFAULT 'NGN' NOT NULL
      );

      -- Categories table
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY NOT NULL, 
        backend_id INTEGER UNIQUE, -- ID from postgres, null if local only initially
        category_name TEXT NOT NULL,
        user_id INTEGER NOT NULL,
        is_deleted INTEGER DEFAULT 0,
        synced INTEGER DEFAULT 0,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      );

      -- Income table
      CREATE TABLE IF NOT EXISTS income (
        id INTEGER PRIMARY KEY NOT NULL,
        backend_id INTEGER UNIQUE,
        amount REAL NOT NULL,
        source TEXT NOT NULL,
        type TEXT, -- cash/card
        date TIMESTAMP NOT NULL,
        user_id INTEGER NOT NULL,
        synced INTEGER DEFAULT 0,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        currency TEXT DEFAULT 'NGN' NOT NULL
      );

      -- Spending table
      CREATE TABLE IF NOT EXISTS spending (
        id INTEGER PRIMARY KEY NOT NULL,
        backend_id INTEGER UNIQUE,
        amount REAL NOT NULL,
        notes TEXT,
        item_name TEXT,
        date TIMESTAMP NOT NULL,
        user_id INTEGER NOT NULL,
        category_id INTEGER,
        is_deleted INTEGER DEFAULT 0,
        synced INTEGER DEFAULT 0,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        currency TEXT DEFAULT 'NGN' NOT NULL
      );

      -- Savings Goals table
      CREATE TABLE IF NOT EXISTS savings_goals (
        id INTEGER PRIMARY KEY NOT NULL,
        backend_id INTEGER UNIQUE,
        goal_name TEXT NOT NULL,
        target_amount REAL NOT NULL,
        deadline TIMESTAMP,
        user_id INTEGER NOT NULL,
        created_at TIMESTAMP NOT NULL,
        synced INTEGER DEFAULT 0,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        currency TEXT DEFAULT 'NGN' NOT NULL
      );

      -- Savings Contributions table
      CREATE TABLE IF NOT EXISTS savings_contributions (
        id INTEGER PRIMARY KEY NOT NULL,
        backend_id INTEGER UNIQUE,
        amount REAL NOT NULL,
        date TIMESTAMP NOT NULL,
        goal_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        synced INTEGER DEFAULT 0,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        currency TEXT DEFAULT 'NGN' NOT NULL,
        FOREIGN KEY (goal_id) REFERENCES savings_goals (id)
      );
    `);
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};
