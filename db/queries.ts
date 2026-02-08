import { db } from './index';

// --- Income ---
export const addIncome = (amount: number, source: string, type: string, date: string, userId: number) => {
    try {
        db.runSync(
            `INSERT INTO income (amount, source, type, date, user_id, is_deleted) VALUES (?, ?, ?, ?, ?, 0)`,
            [amount, source, type, date, userId]
        );
        return true;
    } catch (error) {
        console.error('Error adding income:', error);
        return false;
    }
};

export const getIncomes = (userId: number) => {
    try {
        return db.getAllSync(`SELECT * FROM income WHERE user_id = ? ORDER BY date DESC`, [userId]);
    } catch (error) {
        console.error('Error getting incomes:', error);
        return [];
    }
};

// --- Spending ---
export const addSpending = (amount: number, notes: string, itemName: string, categoryId: number | null, date: string, userId: number) => {
    try {
        db.runSync(
            `INSERT INTO spending (amount, notes, item_name, category_id, date, user_id, is_deleted) VALUES (?, ?, ?, ?, ?, ?, 0)`,
            [amount, notes, itemName, categoryId, date, userId]
        );
        return true;
    } catch (error) {
        console.error('Error adding spending:', error);
        return false;
    }
};

export const getSpendings = (userId: number) => {
    try {
        return db.getAllSync(`SELECT * FROM spending WHERE user_id = ? AND is_deleted = 0 ORDER BY date DESC`, [userId]);
    } catch (error) {
        console.error('Error getting spendings:', error);
        return [];
    }
};

// --- Savings ---
export const addSavingsGoal = (goalName: string, targetAmount: number, deadline: string, userId: number) => {
    try {
        const result = db.runSync(
            `INSERT INTO savings_goals (goal_name, target_amount, deadline, user_id, created_at) VALUES (?, ?, ?, ?, ?)`,
            [goalName, targetAmount, deadline, userId, new Date().toISOString()]
        );
        return result.lastInsertRowId;
    } catch (error) {
        console.error('Error adding savings goal:', error);
        return null;
    }
};

export const getSavingsGoals = (userId: number) => {
    try {
        const goals = db.getAllSync(`SELECT * FROM savings_goals WHERE user_id = ?`, [userId]);
        // Enhance goals with current amount calculation
        return goals.map((goal: any) => {
            const contributions = db.getAllSync('SELECT amount FROM savings_contributions WHERE goal_id = ?', [goal.id]);
            const currentAmount = contributions.reduce((sum: number, c: any) => sum + c.amount, 0);
            return { ...goal, current_amount: currentAmount };
        });
    } catch (error) {
        console.error('Error getting savings goals:', error);
        return [];
    }
};

export const addSavingsContribution = (amount: number, date: string, goalId: number, userId: number) => {
    try {
        db.runSync(
            `INSERT INTO savings_contributions (amount, date, goal_id, user_id) VALUES (?, ?, ?, ?)`,
            [amount, date, goalId, userId]
        );
        return true;
    } catch (error) {
        console.error('Error adding contribution:', error);
        return false;
    }
};

export const getSavingsContributions = (goalId: number) => {
    try {
        return db.getAllSync(`SELECT * FROM savings_contributions WHERE goal_id = ? ORDER BY date DESC`, [goalId]);
    } catch (error) {
        console.error('Error getting contributions:', error);
        return [];
    }
};

// --- Dashboard Utils ---
export const getTotalIncome = (userId: number) => {
    try {
        const result = db.getAllSync<{ total: number }>(`SELECT SUM(amount) as total FROM income WHERE user_id = ?`, [userId]);
        return result[0]?.total || 0;
    } catch (error) {
        console.error('Error getting total income:', error);
        return 0;
    }
};

export const getTotalSpending = (userId: number) => {
    try {
        const result = db.getAllSync<{ total: number }>(`SELECT SUM(amount) as total FROM spending WHERE user_id = ? AND is_deleted = 0`, [userId]);
        return result[0]?.total || 0;
    } catch (error) {
        console.error('Error getting total spending:', error);
        return 0;
    }
};

export const getLatestSpending = (userId: number) => {
    try {
        const result = db.getAllSync<{ amount: number, item_name: string | null, category_id: number | null, date: string }>(
            `SELECT amount, item_name, category_id, date FROM spending WHERE user_id = ? AND is_deleted = 0 ORDER BY date DESC LIMIT 1`,
            [userId]
        );
        return result[0] || null;
    } catch (error) {
        console.error('Error getting latest spending:', error);
        return null;
    }
};

export const getWeeklySpending = (userId: number) => {
    try {
        // Get spending for the last 7 days
        // We group by date(date) to aggregate per day
        // Note: Expo SQLite uses limited SQL, but strftime usually works for basic date extraction
        const query = `
            SELECT 
                strftime('%Y-%m-%d', date) as day, 
                SUM(amount) as total 
            FROM spending 
            WHERE user_id = ? 
              AND is_deleted = 0 
              AND date >= date('now', '-6 days')
            GROUP BY day
            ORDER BY day ASC
        `;
        const result = db.getAllSync<{ day: string, total: number }>(query, [userId]);

        // We might want to fill in missing days with 0 in the UI logic or here
        // For now, let's return the raw rows
        return result;
    } catch (error) {
        console.error('Error getting weekly spending:', error);
        // Fallback or empty array
        return [];
    }
};
