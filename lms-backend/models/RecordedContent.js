const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RecordedContent = sequelize.define('RecordedContent', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  courseId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'courses',
      key: 'id'
    }
  },
  batchId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'batches',
      key: 'id'
    }
  },
  teacherId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  liveSessionId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'live_sessions',
      key: 'id'
    }
  },
  videoUrl: {
    type: DataTypes.STRING,
    allowNull: false
  },
  thumbnailUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  duration: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Duration in seconds'
  },
  fileSize: {
    type: DataTypes.BIGINT,
    allowNull: true,
    comment: 'File size in bytes'
  },
  format: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: 'mp4'
  },
  quality: {
    type: DataTypes.ENUM('360p', '480p', '720p', '1080p'),
    defaultValue: '720p'
  },
  status: {
    type: DataTypes.ENUM('processing', 'ready', 'failed'),
    defaultValue: 'processing'
  },
  views: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  downloads: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  isPublic: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  tags: {
    type: DataTypes.JSON,
    allowNull: true
  },
  metadata: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Video metadata like resolution, codec, etc.'
  }
}, {
  timestamps: true,
  tableName: 'recorded_content'
});

module.exports = RecordedContent;
