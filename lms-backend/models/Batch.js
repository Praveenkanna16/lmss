const { DataTypes, Op } = require('sequelize');
const sequelize = require('../config/database');

const Batch = sequelize.define('Batch', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 100]
    }
  },
  courseId: {
    type: sequelize.getDialect() === 'postgres' ? DataTypes.UUID : DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'courses',
      key: 'id'
    },
    field: 'course_id' // Map to actual database column
  },
  teacherId: {
    type: sequelize.getDialect() === 'postgres' ? DataTypes.UUID : DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    field: 'teacher_id' // Map to actual database column
  },
  // Students stored as JSON array
  students: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  // Schedule stored as JSON array
  schedule: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  studentLimit: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 100
    }
  },
  enrollmentType: {
    type: DataTypes.ENUM('open', 'invite_only', 'approval_required'),
    defaultValue: 'open'
  },
  enrollmentFee: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  // Pricing stored as JSON string for SQLite
  pricing: {
    type: DataTypes.TEXT,
    defaultValue: '{"originalPrice":0,"discountPrice":0,"discountPercentage":0,"currency":"INR"}'
  },
  // Settings stored as JSON string for SQLite
  settings: {
    type: DataTypes.TEXT,
    defaultValue: '{"isActive":true,"isPublished":false,"allowWaitlist":true,"autoEnrollment":false,"notificationsEnabled":true,"recordingEnabled":true,"chatEnabled":true}'
  },
  // Analytics stored as JSON string for SQLite
  analytics: {
    type: DataTypes.TEXT,
    defaultValue: '{"totalSessions":0,"averageAttendance":0,"completionRate":0,"studentEngagement":0,"teacherRating":0,"revenueGenerated":0}'
  },
  // Announcements stored as JSON string for SQLite
  announcements: {
    type: DataTypes.TEXT,
    defaultValue: '[]'
  },
  // Study Materials stored as JSON string for SQLite
  materials: {
    type: DataTypes.TEXT,
    defaultValue: '[]'
  },
  // Progress stored as JSON string for SQLite
  progress: {
    type: DataTypes.TEXT,
    defaultValue: '{"startDate":"","endDate":"","currentModule":1,"sessionsCompleted":0,"sessionsRemaining":0}'
  },
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  studentCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'batches',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    { fields: ['course_id'] },
    { fields: ['teacher_id'] },
    { fields: ['created_at'] }
  ]
});

// Hooks
Batch.beforeUpdate(async (batch) => {
  // Update sessions count in progress
  try {
    const schedule = JSON.parse(batch.schedule || '[]');
    const now = new Date();

    const completedSessions = schedule.filter(session => {
      const endTime = new Date(session.endTime);
      return endTime < now && session.status === 'completed';
    }).length;

    const remainingSessions = schedule.filter(session => {
      const startTime = new Date(session.startTime);
      return startTime > now && session.status === 'scheduled';
    }).length;

    const progress = JSON.parse(batch.progress || '{}');
    progress.sessionsCompleted = completedSessions;
    progress.sessionsRemaining = remainingSessions;
    batch.progress = JSON.stringify(progress);
  } catch (error) {
    console.error('Error updating batch progress:', error);
  }
});

// Static methods
Batch.getActiveBatches = async function() {
  const now = new Date();
  const batches = await this.findAll({
    order: [['created_at', 'ASC']]
  });

  // Filter active batches in JavaScript
  return batches.filter(batch => {
    try {
      const settings = JSON.parse(batch.settings || '{}');
      const progress = JSON.parse(batch.progress || '{}');

      const isActive = settings.isActive === true;
      const startDate = progress.startDate ? new Date(progress.startDate) : null;
      const endDate = progress.endDate ? new Date(progress.endDate) : null;

      return isActive &&
             startDate &&
             endDate &&
             startDate <= now &&
             endDate >= now;
    } catch (error) {
      console.error('Error parsing batch data:', error);
      return false;
    }
  });
};

Batch.getBatchesByTeacher = async function(teacherId) {
  try {
    // Get sequelize instance and models
    const db = require('./index');
    const { User, Course } = db;
    
    const batches = await this.findAll({
      where: { teacherId: teacherId }, // Use teacherId not teacher_id
      include: [
        {
          model: User,
          as: 'teacher',
          attributes: ['id', 'name', 'email'],
          required: false
        },
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'title', 'category', 'level'],
          required: false
        }
      ],
      order: [['created_at', 'DESC']]
    });

    // Parse students JSON and add student count
    return batches.map(batch => {
      const batchData = batch.toJSON();
      try {
        const students = JSON.parse(batch.students || '[]');
        batchData.studentCount = students.length;
        batchData.students = students;
      } catch (error) {
        batchData.studentCount = 0;
        batchData.students = [];
      }
      return batchData;
    });
  } catch (error) {
    console.error('Error in getBatchesByTeacher:', error);
    // Fallback: return batches without includes if there's an issue
    const batches = await this.findAll({
      where: { teacherId: teacherId }, // Use teacherId not teacher_id
      order: [['created_at', 'DESC']]
    });
    
    return batches.map(batch => {
      const batchData = batch.toJSON();
      try {
        const students = JSON.parse(batch.students || '[]');
        batchData.studentCount = students.length;
        batchData.students = students;
      } catch (error) {
        batchData.studentCount = 0;
        batchData.students = [];
      }
      return batchData;
    });
  }
};

Batch.getBatchesByStudent = async function(studentId) {
  const batches = await this.findAll({
    order: [['created_at', 'ASC']]
  });

  // Filter batches where student is enrolled
  return batches.filter(batch => {
    try {
      const settings = JSON.parse(batch.settings || '{}');
      if (!settings.isActive) return false;

      // Handle different formats of students data
      let students = [];
      if (typeof batch.students === 'string') {
        try {
          students = JSON.parse(batch.students);
        } catch (e) {
          // If it's not valid JSON, treat it as empty array
          students = [];
        }
      } else if (Array.isArray(batch.students)) {
        students = batch.students;
      }
      
      // Ensure students is an array before calling .some()
      if (!Array.isArray(students)) {
        return false;
      }
      
      return students.some(student => student.student === studentId || student.id === studentId || student === studentId);
    } catch (error) {
      console.error('Error parsing batch data:', error);
      return false;
    }
  });
};

Batch.getUpcomingSessions = async function(limit = 20) {
  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const batches = await this.findAll({
    order: [['created_at', 'ASC']]
  });

  const upcomingSessions = [];

  batches.forEach(batch => {
    try {
      const settings = JSON.parse(batch.settings || '{}');
      if (!settings.isActive) return;

      const schedule = JSON.parse(batch.schedule || '[]');
      const validSessions = schedule.filter(session => {
        const startTime = new Date(session.startTime);
        return startTime >= now && startTime <= nextWeek && session.status === 'scheduled';
      });

      validSessions.forEach(session => {
        upcomingSessions.push({
          ...session,
          batchId: batch.id,
          batchName: batch.name,
          courseId: batch.course_id,
          teacherId: batch.teacher_id
        });
      });
    } catch (error) {
      console.error('Error parsing batch schedule:', error);
    }
  });

  return upcomingSessions
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
    .slice(0, limit);
};

// Instance methods
Batch.prototype.addStudent = async function(studentId, enrolledBy = null) {
  try {
    let students = [];
    try {
      students = JSON.parse(this.students || '[]');
    } catch (err) {
      console.error('Error parsing students in addStudent:', err);
      students = [];
    }

    // Ensure students is an array
    if (!Array.isArray(students)) {
      students = [];
    }

    // Check if student already exists - handle both object and primitive formats
    const studentExists = students.some(s => {
      if (typeof s === 'object' && s !== null) {
        return s.student === studentId || s.id === studentId;
      } else {
        return s === studentId;
      }
    });

    if (studentExists) {
      throw new Error('Student is already enrolled in this batch');
    }

    // Check if batch is full
    if (students.length >= this.studentLimit) {
      throw new Error('Batch is full. Cannot enroll more students.');
    }

    // Add student
    students.push({
      student: studentId,
      enrolledBy: enrolledBy || studentId,
      enrolledAt: new Date().toISOString(),
      status: 'active',
      progress: {
        modulesCompleted: 0,
        totalModules: 0, // This would need to be calculated from course modules
        overallProgress: 0,
        lastActivity: new Date().toISOString()
      }
    });

    this.students = JSON.stringify(students);
    await this.save();

    // Update course enrollment count
    const Course = require('./Course');
    await Course.increment('students_enrolled', { where: { id: this.course_id } });

    return this;
  } catch (error) {
    console.error('Error adding student to batch:', error);
    throw error;
  }
};

Batch.prototype.removeStudent = async function(studentId) {
  try {
    const students = JSON.parse(this.students || '[]');

    // Find and remove student
    const studentIndex = students.findIndex(s => s.student === studentId);

    if (studentIndex === -1) {
      throw new Error('Student not found in this batch');
    }

    students.splice(studentIndex, 1);
    this.students = JSON.stringify(students);
    await this.save();

    // Update course enrollment count
    const Course = require('./Course');
    await Course.decrement('students_enrolled', { where: { id: this.course_id } });

    return this;
  } catch (error) {
    console.error('Error removing student from batch:', error);
    throw error;
  }
};

Batch.prototype.updateAttendance = async function(sessionId, studentId, attendanceData) {
  try {
    const schedule = JSON.parse(this.schedule || '[]');
    const sessionIndex = schedule.findIndex(s => s._id === sessionId || s.id === sessionId);

    if (sessionIndex === -1) {
      throw new Error('Session not found');
    }

    const session = schedule[sessionIndex];
    const attendanceIndex = (session.attendance || []).findIndex(a => a.student === studentId);

    if (attendanceIndex >= 0) {
      // Update existing attendance
      session.attendance[attendanceIndex] = {
        ...session.attendance[attendanceIndex],
        ...attendanceData
      };
    } else {
      // Add new attendance record
      if (!session.attendance) session.attendance = [];
      session.attendance.push({
        student: studentId,
        ...attendanceData
      });
    }

    this.schedule = JSON.stringify(schedule);
    await this.save();

    return session;
  } catch (error) {
    console.error('Error updating attendance:', error);
    throw error;
  }
};

Batch.prototype.getAttendanceReport = function(studentId = null) {
  try {
    const schedule = JSON.parse(this.schedule || '[]');
    const students = JSON.parse(this.students || '[]');

    const report = {
      totalSessions: schedule.length,
      completedSessions: schedule.filter(s => s.status === 'completed').length,
      attendanceRate: 0,
      sessions: []
    };

    schedule.forEach(session => {
      if (studentId) {
        const studentAttendance = (session.attendance || []).find(a => a.student === studentId);
        report.sessions.push({
          sessionId: session._id || session.id,
          topic: session.topic,
          startTime: session.startTime,
          status: studentAttendance?.status || 'absent',
          duration: studentAttendance?.duration || 0
        });
      }
    });

    if (studentId && report.sessions.length > 0) {
      const presentSessions = report.sessions.filter(s => s.status === 'present').length;
      report.attendanceRate = Math.round((presentSessions / report.sessions.length) * 100);
    }

    return report;
  } catch (error) {
    console.error('Error generating attendance report:', error);
    return {
      totalSessions: 0,
      completedSessions: 0,
      attendanceRate: 0,
      sessions: []
    };
  }
};

// Associations
Batch.associate = (models) => {
  Batch.belongsTo(models.Course, { foreignKey: 'course_id', as: 'course' });
  Batch.belongsTo(models.User, { foreignKey: 'teacher_id', as: 'teacher' });
};

module.exports = Batch;