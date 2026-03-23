/**
 * Database Configuration
 * Mock Implementation for Environment without MySQL
 */

const mockDb = {
  async query(sql, params = []) {
    console.log(`[Mock DB] Executing: ${sql.substring(0, 100)}...`);
    
    // Auth: Admin/HOD Login
    if (sql.includes('FROM admins WHERE email = ?')) {
      const email = params[0];
      if (email === 'admin@campus.edu' || email === 'hod.cs@campus.edu') {
        return [[{
          id: 1,
          name: email === 'admin@campus.edu' ? 'System Administrator' : 'HOD Computer Science',
          email: email,
          password: '$2a$10$RSiboRh0Ece6hPD94feNHepNT2iUlpqP6NtHvxPJKwwr4HtaZTiea', // admin123
          role: email === 'admin@campus.edu' ? 'admin' : 'hod',
          department: email === 'hod.cs@campus.edu' ? 'Computer Science' : null,
          is_active: 1
        }]];
      }
      return [[]];
    }

    // Auth: Student Login
    if (sql.includes('FROM students WHERE email = ?')) {
      const email = params[0];
      if (email === 'arjun@student.edu') {
        return [[{
          id: 1,
          name: 'Arjun Sharma',
          email: 'arjun@student.edu',
          password: '$2a$10$9cFFCmNsSCAhCkv7nk.ngeKWG/Oc6auhQtkDmCQ3XBD8n7Mi0/wJC', // student123
          course: 'Computer Science',
          roll_number: 'CS2024001',
          is_active: 1
        }]];
      }
      return [[]];
    }

    if (sql.includes('FROM teachers WHERE email = ?')) {
      const email = params[0];
      if (email === 'suresh@teacher.edu') {
        return [[{
          id: 1,
          name: 'Dr. Suresh Kumar',
          email: 'suresh@teacher.edu',
          password: '$2a$10$P0Pv.voiXg5PykdsuYlj1OEcR.qIIUHmIFZmJRtv7ikExR8gmrhdW', // teacher123
          department: 'Computer Science',
          is_active: 1
        }]];
      }
      return [[]];
    }
    if (sql.includes('COUNT(*) AS total, SUM(status = \'pending\')')) {
      return [[{ total: 25, pending: 10, in_progress: 8, resolved: 7 }]];
    }

    // Complaints All
    if (sql.includes('SELECT c.*, CASE WHEN ? THEN s.name')) {
      return [[
        { id: 1, title: 'Projector Issue', category: 'classroom', status: 'pending', created_at: new Date(), student_name: 'Unknown' },
        { id: 2, title: 'Bus Delay', category: 'transport', status: 'in_progress', created_at: new Date(), student_name: 'Unknown' }
      ]];
    }

    // Default empty result for other queries
    return [[]];
  },
  async getConnection() {
    return {
      query: this.query,
      release: () => {}
    };
  }
};

console.log('╔══════════════════════════════════════════════════════╗');
console.log('║   MOCK DATABASE ENABLED (MySQL Not Found)            ║');
console.log('║   Service will be available with sample data         ║');
console.log('╚══════════════════════════════════════════════════════╝');

module.exports = mockDb;
