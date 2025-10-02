/**
 * database.js - IndexedDB implementation for the Dynamic Forms Management System
 * Handles database operations for users and forms
 */

class Database {
    constructor() {
        this.dbName = 'formsManagementDB';
        this.dbVersion = 1;
        this.db = null;
        this.initDatabase();
    }

    /**
     * Initialize the database and create object stores
     */
    async initDatabase() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = (event) => {
                console.error('Database error:', event.target.error);
                reject('Could not open database');
            };

            request.onsuccess = (event) => {
                this.db = event.target.result;
                console.log('Database opened successfully');
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // Create users store
                if (!db.objectStoreNames.contains('users')) {
                    const usersStore = db.createObjectStore('users', { keyPath: 'username' });
                    usersStore.createIndex('role', 'role', { unique: false });
                    
                    // Add default users
                    usersStore.transaction.oncomplete = () => {
                        const usersTx = db.transaction('users', 'readwrite');
                        const usersStore = usersTx.objectStore('users');
                        
                        // Add admin user
                        usersStore.add({
                            username: 'admin',
                            password: 'admin123',
                            role: 'admin',
                            name: 'مدير النظام'
                        });
                        
                        // Add regular user
                        usersStore.add({
                            username: 'user',
                            password: 'user123',
                            role: 'user',
                            name: 'مستخدم عادي'
                        });
                    };
                }
                
                // Create forms store
                if (!db.objectStoreNames.contains('forms')) {
                    const formsStore = db.createObjectStore('forms', { keyPath: 'id', autoIncrement: true });
                    formsStore.createIndex('title', 'title', { unique: false });
                    formsStore.createIndex('createdBy', 'createdBy', { unique: false });
                    formsStore.createIndex('createdAt', 'createdAt', { unique: false });
                }
                
                // Create submissions store
                if (!db.objectStoreNames.contains('submissions')) {
                    const submissionsStore = db.createObjectStore('submissions', { keyPath: 'id', autoIncrement: true });
                    submissionsStore.createIndex('formId', 'formId', { unique: false });
                    submissionsStore.createIndex('submittedBy', 'submittedBy', { unique: false });
                    submissionsStore.createIndex('submittedAt', 'submittedAt', { unique: false });
                }
            };
        });
    }

    /**
     * User related operations
     */
    async authenticateUser(username, password) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject('Database not initialized');
                return;
            }

            const transaction = this.db.transaction(['users'], 'readonly');
            const store = transaction.objectStore('users');
            const request = store.get(username);

            request.onsuccess = (event) => {
                const user = event.target.result;
                if (user && user.password === password) {
                    // Don't send password back to client
                    const { password, ...userWithoutPassword } = user;
                    resolve(userWithoutPassword);
                } else {
                    resolve(null);
                }
            };

            request.onerror = (event) => {
                reject('Error fetching user');
            };
        });
    }

    async getAllUsers() {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject('Database not initialized');
                return;
            }

            const transaction = this.db.transaction(['users'], 'readonly');
            const store = transaction.objectStore('users');
            const request = store.getAll();

            request.onsuccess = (event) => {
                // Remove passwords from results
                const users = event.target.result.map(user => {
                    const { password, ...userWithoutPassword } = user;
                    return userWithoutPassword;
                });
                resolve(users);
            };

            request.onerror = (event) => {
                reject('Error fetching users');
            };
        });
    }

    async addUser(user) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject('Database not initialized');
                return;
            }

            const transaction = this.db.transaction(['users'], 'readwrite');
            const store = transaction.objectStore('users');
            const request = store.add(user);

            request.onsuccess = () => {
                resolve(true);
            };

            request.onerror = (event) => {
                reject('Error adding user: ' + event.target.error);
            };
        });
    }

    async updateUser(user) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject('Database not initialized');
                return;
            }

            const transaction = this.db.transaction(['users'], 'readwrite');
            const store = transaction.objectStore('users');
            const request = store.put(user);

            request.onsuccess = () => {
                resolve(true);
            };

            request.onerror = (event) => {
                reject('Error updating user: ' + event.target.error);
            };
        });
    }

    async deleteUser(username) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject('Database not initialized');
                return;
            }

            const transaction = this.db.transaction(['users'], 'readwrite');
            const store = transaction.objectStore('users');
            const request = store.delete(username);

            request.onsuccess = () => {
                resolve(true);
            };

            request.onerror = (event) => {
                reject('Error deleting user: ' + event.target.error);
            };
        });
    }

    /**
     * Form related operations
     */
    async addForm(form) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject('Database not initialized');
                return;
            }

            // Add creation timestamp
            form.createdAt = new Date().toISOString();
            
            const transaction = this.db.transaction(['forms'], 'readwrite');
            const store = transaction.objectStore('forms');
            const request = store.add(form);

            request.onsuccess = (event) => {
                resolve(event.target.result); // Returns the generated ID
            };

            request.onerror = (event) => {
                reject('Error adding form: ' + event.target.error);
            };
        });
    }

    async getForm(id) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject('Database not initialized');
                return;
            }

            const transaction = this.db.transaction(['forms'], 'readonly');
            const store = transaction.objectStore('forms');
            const request = store.get(id);

            request.onsuccess = (event) => {
                resolve(event.target.result);
            };

            request.onerror = (event) => {
                reject('Error fetching form');
            };
        });
    }

    async getAllForms() {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject('Database not initialized');
                return;
            }

            const transaction = this.db.transaction(['forms'], 'readonly');
            const store = transaction.objectStore('forms');
            const request = store.getAll();

            request.onsuccess = (event) => {
                resolve(event.target.result);
            };

            request.onerror = (event) => {
                reject('Error fetching forms');
            };
        });
    }

    async updateForm(form) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject('Database not initialized');
                return;
            }

            // Add update timestamp
            form.updatedAt = new Date().toISOString();
            
            const transaction = this.db.transaction(['forms'], 'readwrite');
            const store = transaction.objectStore('forms');
            const request = store.put(form);

            request.onsuccess = () => {
                resolve(true);
            };

            request.onerror = (event) => {
                reject('Error updating form: ' + event.target.error);
            };
        });
    }

    async deleteForm(id) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject('Database not initialized');
                return;
            }

            const transaction = this.db.transaction(['forms'], 'readwrite');
            const store = transaction.objectStore('forms');
            const request = store.delete(id);

            request.onsuccess = () => {
                resolve(true);
            };

            request.onerror = (event) => {
                reject('Error deleting form: ' + event.target.error);
            };
        });
    }

    /**
     * Submission related operations
     */
    async addSubmission(submission) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject('Database not initialized');
                return;
            }

            // Add submission timestamp
            submission.submittedAt = new Date().toISOString();
            
            const transaction = this.db.transaction(['submissions'], 'readwrite');
            const store = transaction.objectStore('submissions');
            const request = store.add(submission);

            request.onsuccess = (event) => {
                resolve(event.target.result); // Returns the generated ID
            };

            request.onerror = (event) => {
                reject('Error adding submission: ' + event.target.error);
            };
        });
    }

    async getSubmission(id) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject('Database not initialized');
                return;
            }

            const transaction = this.db.transaction(['submissions'], 'readonly');
            const store = transaction.objectStore('submissions');
            const request = store.get(id);

            request.onsuccess = (event) => {
                resolve(event.target.result);
            };

            request.onerror = (event) => {
                reject('Error fetching submission');
            };
        });
    }

    async getSubmissionsByForm(formId) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject('Database not initialized');
                return;
            }

            const transaction = this.db.transaction(['submissions'], 'readonly');
            const store = transaction.objectStore('submissions');
            const index = store.index('formId');
            const request = index.getAll(formId);

            request.onsuccess = (event) => {
                resolve(event.target.result);
            };

            request.onerror = (event) => {
                reject('Error fetching submissions');
            };
        });
    }

    async updateSubmission(submission) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject('Database not initialized');
                return;
            }

            // Add update timestamp
            submission.updatedAt = new Date().toISOString();
            
            const transaction = this.db.transaction(['submissions'], 'readwrite');
            const store = transaction.objectStore('submissions');
            const request = store.put(submission);

            request.onsuccess = () => {
                resolve(true);
            };

            request.onerror = (event) => {
                reject('Error updating submission: ' + event.target.error);
            };
        });
    }

    async deleteSubmission(id) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject('Database not initialized');
                return;
            }

            const transaction = this.db.transaction(['submissions'], 'readwrite');
            const store = transaction.objectStore('submissions');
            const request = store.delete(id);

            request.onsuccess = () => {
                resolve(true);
            };

            request.onerror = (event) => {
                reject('Error deleting submission: ' + event.target.error);
            };
        });
    }
}

// Create a singleton instance
const db = new Database();