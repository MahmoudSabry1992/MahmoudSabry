/**
 * test-db.js - Test file for database functionality
 * This file contains tests for the IndexedDB implementation
 */

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', async () => {
    // Create test container
    const testContainer = document.createElement('div');
    testContainer.id = 'db-test-container';
    testContainer.className = 'p-6 max-w-4xl mx-auto bg-white rounded-xl shadow-md mt-8 mb-8';
    testContainer.innerHTML = `
        <h1 class="text-2xl font-bold text-center mb-6">اختبار قاعدة البيانات</h1>
        <div class="space-y-4">
            <div id="test-status" class="p-4 bg-gray-100 rounded-lg">
                <p>جاري تهيئة الاختبارات...</p>
            </div>
            <div id="test-results" class="space-y-2"></div>
        </div>
    `;
    
    // Add test container to body
    document.body.appendChild(testContainer);
    
    // Initialize test results
    const testStatus = document.getElementById('test-status');
    const testResults = document.getElementById('test-results');
    
    // Helper function to log test results
    function logTest(name, success, message = '') {
        const resultDiv = document.createElement('div');
        resultDiv.className = `p-3 rounded-lg ${success ? 'bg-green-100 border-green-300' : 'bg-red-100 border-red-300'} border`;
        resultDiv.innerHTML = `
            <div class="flex items-center">
                <span class="${success ? 'text-green-600' : 'text-red-600'} font-bold ml-2">
                    ${success ? '✓' : '✗'}
                </span>
                <span class="font-medium">${name}</span>
            </div>
            ${message ? `<p class="mt-1 text-sm text-gray-600">${message}</p>` : ''}
        `;
        testResults.appendChild(resultDiv);
        console.log(`Test: ${name} - ${success ? 'PASSED' : 'FAILED'}${message ? ' - ' + message : ''}`);
    }
    
    // Update status
    testStatus.innerHTML = '<p>جاري تنفيذ الاختبارات...</p>';
    
    try {
        // Wait for database to initialize
        await new Promise(resolve => {
            const checkDb = () => {
                if (db && db.db) {
                    resolve();
                } else {
                    setTimeout(checkDb, 100);
                }
            };
            checkDb();
        });
        
        // Test 1: Database initialization
        try {
            if (db && db.db) {
                logTest('تهيئة قاعدة البيانات', true, 'تم فتح قاعدة البيانات بنجاح');
            } else {
                logTest('تهيئة قاعدة البيانات', false, 'فشل في فتح قاعدة البيانات');
            }
        } catch (error) {
            logTest('تهيئة قاعدة البيانات', false, `خطأ: ${error.message}`);
        }
        
        // Test 2: User Authentication
        try {
            // Test valid admin credentials
            const adminUser = await db.authenticateUser('admin', 'admin123');
            if (adminUser && adminUser.role === 'admin') {
                logTest('مصادقة المستخدم (أدمن)', true, 'تم تسجيل دخول المدير بنجاح');
            } else {
                logTest('مصادقة المستخدم (أدمن)', false, 'فشل في تسجيل دخول المدير');
            }
            
            // Test valid user credentials
            const regularUser = await db.authenticateUser('user', 'user123');
            if (regularUser && regularUser.role === 'user') {
                logTest('مصادقة المستخدم (عادي)', true, 'تم تسجيل دخول المستخدم العادي بنجاح');
            } else {
                logTest('مصادقة المستخدم (عادي)', false, 'فشل في تسجيل دخول المستخدم العادي');
            }
            
            // Test invalid credentials
            const invalidUser = await db.authenticateUser('invalid', 'wrongpassword');
            if (!invalidUser) {
                logTest('مصادقة المستخدم (غير صالح)', true, 'تم رفض بيانات الدخول غير الصالحة بنجاح');
            } else {
                logTest('مصادقة المستخدم (غير صالح)', false, 'تم قبول بيانات دخول غير صالحة بشكل خاطئ');
            }
        } catch (error) {
            logTest('مصادقة المستخدم', false, `خطأ: ${error.message}`);
        }
        
        // Test 3: Form Operations
        try {
            // Create a test form
            const testForm = {
                title: 'نموذج اختبار',
                description: 'هذا نموذج للاختبار فقط',
                createdBy: 'admin',
                fields: [
                    { type: 'text', label: 'الاسم', required: true },
                    { type: 'email', label: 'البريد الإلكتروني', required: true },
                    { type: 'textarea', label: 'ملاحظات', required: false }
                ]
            };
            
            // Add form
            const formId = await db.addForm(testForm);
            if (formId) {
                logTest('إضافة نموذج', true, `تم إنشاء النموذج بنجاح بالمعرف: ${formId}`);
                
                // Get form
                const retrievedForm = await db.getForm(formId);
                if (retrievedForm && retrievedForm.title === testForm.title) {
                    logTest('استرجاع نموذج', true, 'تم استرجاع النموذج بنجاح');
                    
                    // Update form
                    retrievedForm.title = 'نموذج اختبار محدث';
                    const updateResult = await db.updateForm(retrievedForm);
                    if (updateResult) {
                        logTest('تحديث نموذج', true, 'تم تحديث النموذج بنجاح');
                        
                        // Verify update
                        const updatedForm = await db.getForm(formId);
                        if (updatedForm && updatedForm.title === 'نموذج اختبار محدث') {
                            logTest('التحقق من تحديث النموذج', true, 'تم التحقق من تحديث النموذج بنجاح');
                        } else {
                            logTest('التحقق من تحديث النموذج', false, 'فشل في التحقق من تحديث النموذج');
                        }
                    } else {
                        logTest('تحديث نموذج', false, 'فشل في تحديث النموذج');
                    }
                } else {
                    logTest('استرجاع نموذج', false, 'فشل في استرجاع النموذج');
                }
                
                // Test submission
                const testSubmission = {
                    formId: formId,
                    submittedBy: 'user',
                    data: {
                        'الاسم': 'مستخدم اختبار',
                        'البريد الإلكتروني': 'test@example.com',
                        'ملاحظات': 'هذا اختبار للنظام'
                    }
                };
                
                // Add submission
                const submissionId = await db.addSubmission(testSubmission);
                if (submissionId) {
                    logTest('إضافة استجابة', true, `تم إنشاء الاستجابة بنجاح بالمعرف: ${submissionId}`);
                    
                    // Get submission
                    const retrievedSubmission = await db.getSubmission(submissionId);
                    if (retrievedSubmission && retrievedSubmission.formId === formId) {
                        logTest('استرجاع استجابة', true, 'تم استرجاع الاستجابة بنجاح');
                        
                        // Get submissions by form
                        const formSubmissions = await db.getSubmissionsByForm(formId);
                        if (formSubmissions && formSubmissions.length > 0) {
                            logTest('استرجاع استجابات النموذج', true, `تم استرجاع ${formSubmissions.length} استجابة للنموذج`);
                        } else {
                            logTest('استرجاع استجابات النموذج', false, 'فشل في استرجاع استجابات النموذج');
                        }
                        
                        // Delete submission
                        const deleteSubmissionResult = await db.deleteSubmission(submissionId);
                        if (deleteSubmissionResult) {
                            logTest('حذف استجابة', true, 'تم حذف الاستجابة بنجاح');
                        } else {
                            logTest('حذف استجابة', false, 'فشل في حذف الاستجابة');
                        }
                    } else {
                        logTest('استرجاع استجابة', false, 'فشل في استرجاع الاستجابة');
                    }
                } else {
                    logTest('إضافة استجابة', false, 'فشل في إنشاء الاستجابة');
                }
                
                // Delete form
                const deleteResult = await db.deleteForm(formId);
                if (deleteResult) {
                    logTest('حذف نموذج', true, 'تم حذف النموذج بنجاح');
                } else {
                    logTest('حذف نموذج', false, 'فشل في حذف النموذج');
                }
            } else {
                logTest('إضافة نموذج', false, 'فشل في إنشاء النموذج');
            }
        } catch (error) {
            logTest('عمليات النموذج', false, `خطأ: ${error.message}`);
        }
        
        // Test 4: Get all users
        try {
            const users = await db.getAllUsers();
            if (users && users.length >= 2) {
                logTest('استرجاع المستخدمين', true, `تم استرجاع ${users.length} مستخدم بنجاح`);
            } else {
                logTest('استرجاع المستخدمين', false, 'فشل في استرجاع المستخدمين');
            }
        } catch (error) {
            logTest('استرجاع المستخدمين', false, `خطأ: ${error.message}`);
        }
        
        // Test 5: Get all forms
        try {
            const forms = await db.getAllForms();
            logTest('استرجاع النماذج', true, `تم استرجاع ${forms.length} نموذج بنجاح`);
        } catch (error) {
            logTest('استرجاع النماذج', false, `خطأ: ${error.message}`);
        }
        
        // Update status
        testStatus.innerHTML = '<p class="text-green-600 font-bold">تم الانتهاء من جميع الاختبارات</p>';
        
    } catch (error) {
        testStatus.innerHTML = `<p class="text-red-600 font-bold">حدث خطأ أثناء الاختبار: ${error.message}</p>`;
        console.error('Test error:', error);
    }
});