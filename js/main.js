'use strict';

// Student class: private fields protect grades and attendance.
class Student {
    #math;
    #programming;
    #database;
    #attendance;

    constructor(name, math, programming, database, attendance) {
        const cleanName = String(name ?? '').trim();

        if (!cleanName) {
            throw new Error('من فضلك أدخل اسم الطالب.');
        }

        this.name = cleanName;
        this.math = math;
        this.programming = programming;
        this.database = database;
        this.attendance = attendance;
    }

    validateScore(value, fieldName) {
        if (value === '' || value === null || value === undefined) {
            throw new Error(`حقل ${fieldName} مطلوب.`);
        }

        const number = Number(value);

        if (!Number.isFinite(number)) {
            throw new Error(`حقل ${fieldName} يجب أن يحتوي على رقم صحيح.`);
        }

        if (number < 0 || number > 100) {
            throw new Error(`${fieldName} يجب أن تكون بين 0 و100.`);
        }

        return number;
    }

    set math(value) {
        this.#math = this.validateScore(value, 'الرياضيات');
    }

    get math() {
        return this.#math;
    }

    set programming(value) {
        this.#programming = this.validateScore(value, 'البرمجة');
    }

    get programming() {
        return this.#programming;
    }

    set database(value) {
        this.#database = this.validateScore(value, 'قواعد البيانات');
    }

    get database() {
        return this.#database;
    }

    set attendance(value) {
        this.#attendance = this.validateScore(value, 'نسبة الحضور');
    }

    get attendance() {
        return this.#attendance;
    }

    get average() {
        return (this.#math + this.#programming + this.#database) / 3;
    }
}

// Main application data.
const studentsList = [];

// DOM elements.
const studentForm = document.getElementById('studentForm');
const studentNameInput = document.getElementById('studentName');
const mathInput = document.getElementById('math');
const programmingInput = document.getElementById('programming');
const databaseInput = document.getElementById('database');
const attendanceInput = document.getElementById('attendance');
const errorBox = document.getElementById('errorBox');
const successBox = document.getElementById('successBox');
const studentsContainer = document.getElementById('studentsList');
const totalStudentsElement = document.getElementById('totalStudents');
const listCountElement = document.getElementById('listCount');
const strugglingCountElement = document.getElementById('strugglingCount');
const reportBox = document.getElementById('reportBox');
const mercyCommitteeButton = document.getElementById('mercyCommittee');

function showError(message) {
    errorBox.textContent = message;
    errorBox.classList.remove('d-none');
    successBox.classList.add('d-none');
}

function showSuccess(message) {
    successBox.textContent = message;
    successBox.classList.remove('d-none');
    errorBox.classList.add('d-none');
}

function clearMessages() {
    errorBox.textContent = '';
    successBox.textContent = '';
    errorBox.classList.add('d-none');
    successBox.classList.add('d-none');
}

function updateCounters() {
    totalStudentsElement.textContent = studentsList.length;
    listCountElement.textContent = `${studentsList.length} طالب`;
}

function displayStudents() {
    if (studentsList.length === 0) {
        studentsContainer.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon" aria-hidden="true">▤</span>
                <p class="mb-1 fw-semibold">لا يوجد طلاب حتى الآن</p>
                <small>أضف أول طالب باستخدام النموذج.</small>
            </div>
        `;
        updateCounters();
        return;
    }

    // Build elements safely: user-provided names are inserted with textContent.
    studentsContainer.replaceChildren();

    studentsList.forEach((student) => {
        const row = document.createElement('div');
        row.className = 'student-row';

        const details = document.createElement('div');
        const name = document.createElement('div');
        name.className = 'student-name';
        name.textContent = student.name;

        const meta = document.createElement('div');
        meta.className = 'student-meta';
        meta.textContent = `الحضور: ${student.attendance}%`;

        details.append(name, meta);

        const average = document.createElement('span');
        average.className = 'average-badge';
        average.textContent = `المتوسط: ${student.average.toFixed(2)}`;

        row.append(details, average);
        studentsContainer.appendChild(row);
    });

    updateCounters();
}

studentForm.addEventListener('submit', (event) => {
    event.preventDefault();
    clearMessages();

    try {
        // Create the object. Setters validate all numeric values.
        const student = new Student(
            studentNameInput.value,
            mathInput.value,
            programmingInput.value,
            databaseInput.value,
            attendanceInput.value
        );

        studentsList.push(student);
        displayStudents();

        studentForm.reset();
        studentNameInput.focus();
        strugglingCountElement.textContent = '—';
        reportBox.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon" aria-hidden="true">▧</span>
                <p class="mb-1 fw-semibold">تم تحديث قائمة الطلاب</p>
                <small>فعّل لجنة الرأفة لإنشاء التقرير من جديد.</small>
            </div>
        `;

        showSuccess(`تمت إضافة الطالب ${student.name} بنجاح.`);
    } catch (error) {
        showError(error.message);
    }
});

mercyCommitteeButton.addEventListener('click', () => {
    clearMessages();

    if (studentsList.length === 0) {
        strugglingCountElement.textContent = '0';
        reportBox.textContent = 'لا يوجد طلاب في القائمة. أضف طالباً أولاً ثم حاول مرة أخرى.';
        showError('لا يمكن تفعيل لجنة الرأفة قبل إضافة طالب واحد على الأقل.');
        return;
    }

    // Filter: students whose original average is between 40 and 49 inclusive.
    const strugglingStudents = studentsList.filter((student) =>
        student.average >= 40 && student.average <= 49
    );

    // Map: add 5 points to the average for the report only.
    const studentsAfterMercy = strugglingStudents.map((student) => ({
        name: student.name,
        oldAverage: student.average,
        newAverage: Math.min(student.average + 5, 100)
    }));

    // Reduce: calculate the sum of the updated averages.
    const totalUpdatedAverages = studentsAfterMercy.reduce(
        (sum, student) => sum + student.newAverage,
        0
    );

    // Avoid division by zero when no students meet the condition.
    const generalAverage = studentsAfterMercy.length > 0
        ? totalUpdatedAverages / studentsAfterMercy.length
        : 0;

    strugglingCountElement.textContent = studentsAfterMercy.length;

    if (studentsAfterMercy.length === 0) {
        reportBox.innerHTML = `
            <div class="text-center py-3">
                <div class="fs-2 mb-2">✓</div>
                <h3 class="h6 fw-bold">لا يوجد طلاب متعثرون</h3>
                <p class="text-secondary small mb-0">لم يتم العثور على طلاب متوسط درجاتهم بين 40 و49.</p>
            </div>
        `;
        return;
    }

    const studentRows = studentsAfterMercy.map((student) => `
        <article class="report-student">
            <div class="fw-bold mb-2">${escapeHTML(student.name)}</div>
            <div class="d-flex flex-wrap gap-3 small text-secondary">
                <span>المتوسط قبل الرأفة: <strong>${student.oldAverage.toFixed(2)}</strong></span>
                <span>بعد إضافة 5 درجات: <strong class="text-success">${student.newAverage.toFixed(2)}</strong></span>
            </div>
        </article>
    `).join('');

    reportBox.innerHTML = `
        <div class="mb-3">
            <p class="eyebrow mb-1">نتيجة المعالجة</p>
            <h3 class="h6 fw-bold mb-0">التقرير النهائي للجنة الرأفة</h3>
        </div>
        <p class="mb-3">عدد الطلاب المتعثرين: <strong>${studentsAfterMercy.length}</strong></p>
        ${studentRows}
        <div class="report-summary mt-3">
            المتوسط العام بعد الرأفة:
            <span class="d-block fs-4">${generalAverage.toFixed(2)}</span>
        </div>
        <p class="text-secondary small mt-3 mb-0">ملاحظة: درجات الطلاب الأصلية لم تتغير؛ تمت إضافة درجات الرأفة في التقرير فقط.</p>
    `;
});

// Escape text before placing user-provided names inside the report template.
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[character]);
}

// Initial screen state.
displayStudents();
