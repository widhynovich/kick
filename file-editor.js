// file-editor.js — File Management & Hot-Reload System
'use strict';

const fs = require('fs');
const path = require('path');
const chokidar = require('chokidar');
const crypto = require('crypto');

class FileEditorManager {
  constructor(baseDir = __dirname) {
    this.baseDir = baseDir;
    this.allowedExtensions = ['.js', '.html', '.css', '.json', '.md', '.txt', '.sql', '.py', '.java'];
    this.watchers = new Map();
    this.fileChangeCallbacks = [];
    this.accessTokens = new Map();
    this.loadAccessTokens();
  }

  /**
   * Generate a secure access token for URL-based access
   */
  generateAccessToken(permissions = {}) {
    const token = crypto.randomBytes(32).toString('hex');
    const tokenData = {
      token,
      createdAt: Date.now(),
      expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000), // 7 days
      permissions: {
        read: permissions.read !== false,
        write: permissions.write === true,
        delete: permissions.delete === true,
        ...permissions
      },
      url: `/editor?access=${token}`
    };
    this.accessTokens.set(token, tokenData);
    this.saveAccessTokens();
    return tokenData;
  }

  /**
   * Validate access token
   */
  validateAccessToken(token) {
    const tokenData = this.accessTokens.get(token);
    if (!tokenData) return false;
    if (tokenData.expiresAt < Date.now()) {
      this.accessTokens.delete(token);
      this.saveAccessTokens();
      return false;
    }
    return tokenData;
  }

  /**
   * Load access tokens from storage
   */
  loadAccessTokens() {
    try {
      const tokenFile = path.join(this.baseDir, '.access_tokens.json');
      if (fs.existsSync(tokenFile)) {
        const data = JSON.parse(fs.readFileSync(tokenFile, 'utf8'));
        this.accessTokens = new Map(Object.entries(data));
      }
    } catch (err) {
      console.warn('⚠️ Could not load access tokens:', err.message);
    }
  }

  /**
   * Save access tokens to storage
   */
  saveAccessTokens() {
    try {
      const tokenFile = path.join(this.baseDir, '.access_tokens.json');
      const data = Object.fromEntries(this.accessTokens);
      fs.writeFileSync(tokenFile, JSON.stringify(data, null, 2));
    } catch (err) {
      console.error('❌ Could not save access tokens:', err.message);
    }
  }

  /**
   * Check if file path is safe (no directory traversal)
   */
  isPathSafe(filePath) {
    const resolved = path.resolve(this.baseDir, filePath);
    return resolved.startsWith(this.baseDir);
  }

  /**
   * Check if file extension is allowed
   */
  isExtensionAllowed(filePath) {
    const ext = path.extname(filePath);
    return this.allowedExtensions.includes(ext);
  }

  /**
   * Read file content
   */
  readFile(filePath) {
    try {
      if (!this.isPathSafe(filePath)) {
        throw new Error('Invalid file path (directory traversal detected)');
      }
      const fullPath = path.resolve(this.baseDir, filePath);
      if (!fs.existsSync(fullPath)) {
        throw new Error(`File not found: ${filePath}`);
      }
      const content = fs.readFileSync(fullPath, 'utf8');
      return {
        success: true,
        path: filePath,
        content,
        size: content.length,
        mtime: fs.statSync(fullPath).mtime
      };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Write/save file content
   */
  writeFile(filePath, content) {
    try {
      if (!this.isPathSafe(filePath)) {
        throw new Error('Invalid file path (directory traversal detected)');
      }
      if (!this.isExtensionAllowed(filePath)) {
        throw new Error(`File type not allowed: ${path.extname(filePath)}`);
      }
      
      const fullPath = path.resolve(this.baseDir, filePath);
      const dir = path.dirname(fullPath);
      
      // Create directory if it doesn't exist
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      fs.writeFileSync(fullPath, content, 'utf8');
      
      // Notify watchers of change
      this.notifyFileChange('write', filePath, content);
      
      return {
        success: true,
        path: filePath,
        message: 'File saved successfully',
        mtime: fs.statSync(fullPath).mtime
      };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Delete file
   */
  deleteFile(filePath) {
    try {
      if (!this.isPathSafe(filePath)) {
        throw new Error('Invalid file path (directory traversal detected)');
      }
      const fullPath = path.resolve(this.baseDir, filePath);
      if (!fs.existsSync(fullPath)) {
        throw new Error(`File not found: ${filePath}`);
      }
      fs.unlinkSync(fullPath);
      this.notifyFileChange('delete', filePath);
      return { success: true, message: 'File deleted successfully' };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  /**
   * List files in directory
   */
  listFiles(dirPath = '') {
    try {
      if (!this.isPathSafe(dirPath)) {
        throw new Error('Invalid file path (directory traversal detected)');
      }
      const fullPath = path.resolve(this.baseDir, dirPath);
      
      if (!fs.existsSync(fullPath)) {
        throw new Error(`Directory not found: ${dirPath}`);
      }

      const items = fs.readdirSync(fullPath);
      const files = [];
      const dirs = [];

      items.forEach(item => {
        const itemPath = path.join(fullPath, item);
        const stats = fs.statSync(itemPath);
        const relativePath = path.relative(this.baseDir, itemPath);

        if (stats.isDirectory() && !item.startsWith('.')) {
          dirs.push({
            name: item,
            type: 'directory',
            path: relativePath,
            mtime: stats.mtime
          });
        } else if (stats.isFile() && !item.startsWith('.')) {
          dirs.push({
            name: item,
            type: 'file',
            path: relativePath,
            ext: path.extname(item),
            size: stats.size,
            mtime: stats.mtime,
            editable: this.isExtensionAllowed(item)
          });
        }
      });

      return {
        success: true,
        path: dirPath || '/',
        items: dirs.sort((a, b) => {
          if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
          return a.name.localeCompare(b.name);
        })
      };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Watch file for changes
   */
  watchFile(filePath, callback) {
    const fullPath = path.resolve(this.baseDir, filePath);
    
    if (!this.watchers.has(filePath)) {
      const watcher = chokidar.watch(fullPath, {
        persistent: true,
        ignored: /(^|[\/\\])\../
      });

      watcher.on('change', () => {
        const result = this.readFile(filePath);
        callback({ type: 'change', ...result });
      });

      this.watchers.set(filePath, watcher);
    }
  }

  /**
   * Stop watching file
   */
  unWatchFile(filePath) {
    const watcher = this.watchers.get(filePath);
    if (watcher) {
      watcher.close();
      this.watchers.delete(filePath);
    }
  }

  /**
   * Register file change callback for real-time updates
   */
  onFileChange(callback) {
    this.fileChangeCallbacks.push(callback);
  }

  /**
   * Notify all listeners of file changes
   */
  notifyFileChange(type, filePath, content = null) {
    this.fileChangeCallbacks.forEach(callback => {
      callback({ type, filePath, content, timestamp: Date.now() });
    });
  }

  /**
   * Create a new file
   */
  createFile(filePath, content = '') {
    if (!this.isExtensionAllowed(filePath)) {
      return { success: false, error: `File type not allowed: ${path.extname(filePath)}` };
    }
    return this.writeFile(filePath, content);
  }

  /**
   * Rename/Move file
   */
  renameFile(oldPath, newPath) {
    try {
      if (!this.isPathSafe(oldPath) || !this.isPathSafe(newPath)) {
        throw new Error('Invalid file path (directory traversal detected)');
      }
      if (!this.isExtensionAllowed(newPath)) {
        throw new Error(`File type not allowed: ${path.extname(newPath)}`);
      }

      const oldFullPath = path.resolve(this.baseDir, oldPath);
      const newFullPath = path.resolve(this.baseDir, newPath);

      if (!fs.existsSync(oldFullPath)) {
        throw new Error(`File not found: ${oldPath}`);
      }

      fs.renameSync(oldFullPath, newFullPath);
      this.notifyFileChange('rename', oldPath + ' -> ' + newPath);
      
      return { success: true, message: 'File renamed successfully' };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  /**
   * Get file stats
   */
  getFileStats(filePath) {
    try {
      if (!this.isPathSafe(filePath)) {
        throw new Error('Invalid file path (directory traversal detected)');
      }
      const fullPath = path.resolve(this.baseDir, filePath);
      if (!fs.existsSync(fullPath)) {
        throw new Error(`File not found: ${filePath}`);
      }
      const stats = fs.statSync(fullPath);
      return {
        success: true,
        path: filePath,
        size: stats.size,
        mtime: stats.mtime,
        isFile: stats.isFile(),
        isDirectory: stats.isDirectory()
      };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }
}

module.exports = FileEditorManager;
