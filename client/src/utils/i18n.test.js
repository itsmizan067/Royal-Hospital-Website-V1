import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MANDATORY_HEALTHCARE_GLOSSARY,
  CONTEXTUAL_PHRASES,
  pickLang,
  localizeDay,
  formatChamberSummaryLocalized,
  localizeSpecialtyName,
  localizeSpecialtyDesc,
  localizeServiceName,
  localizeServiceSummary,
  localizeAppointmentStatus,
  localizeDoctorStatus,
  localizeRoleName,
  localizeBlogCategory,
  localizeGalleryCategory,
  readLangCookie,
} from './i18n.js';

test('enforces all 17 mandatory Bangladeshi healthcare Bangla glossary terms verbatim', () => {
  assert.equal(MANDATORY_HEALTHCARE_GLOSSARY.doctor.bn, 'ডাক্তার');
  assert.equal(MANDATORY_HEALTHCARE_GLOSSARY.department.bn, 'ডিপার্টমেন্ট');
  assert.equal(MANDATORY_HEALTHCARE_GLOSSARY.appointment.bn, 'অ্যাপয়েন্টমেন্ট');
  assert.equal(MANDATORY_HEALTHCARE_GLOSSARY.emergency.bn, 'জরুরি বিভাগ');
  assert.equal(MANDATORY_HEALTHCARE_GLOSSARY.opd.bn, 'বহির্বিভাগ (OPD)');
  assert.equal(MANDATORY_HEALTHCARE_GLOSSARY.icu.bn, 'ICU');
  assert.equal(MANDATORY_HEALTHCARE_GLOSSARY.diagnosticServices.bn, 'রোগ নির্ণয় সেবা');
  assert.equal(MANDATORY_HEALTHCARE_GLOSSARY.laboratory.bn, 'Laboratory');
  assert.equal(MANDATORY_HEALTHCARE_GLOSSARY.pharmacy.bn, 'ফার্মেসি');
  assert.equal(MANDATORY_HEALTHCARE_GLOSSARY.healthCheckup.bn, 'স্বাস্থ্য পরীক্ষা');
  assert.equal(MANDATORY_HEALTHCARE_GLOSSARY.specialist.bn, 'বিশেষজ্ঞ চিকিৎসক');
  assert.equal(MANDATORY_HEALTHCARE_GLOSSARY.consultationFee.bn, 'চিকিৎসকের পরামর্শ ফি');
  assert.equal(MANDATORY_HEALTHCARE_GLOSSARY.chamberTime.bn, 'চেম্বারের সময়');
  assert.equal(MANDATORY_HEALTHCARE_GLOSSARY.available.bn, 'অ্যাভেলেবেল');
  assert.equal(MANDATORY_HEALTHCARE_GLOSSARY.patient.bn, 'রোগী');
  assert.equal(MANDATORY_HEALTHCARE_GLOSSARY.appointmentHistory.bn, 'অ্যাপয়েন্টমেন্টের হিস্টোরি');
  assert.equal(MANDATORY_HEALTHCARE_GLOSSARY.medicalReport.bn, 'রিপোর্ট');
});

test('enforces all 12 contextual Bangla healthcare phrases verbatim', () => {
  assert.equal(CONTEXTUAL_PHRASES.findDoctor.bn, 'ডাক্তার খুঁজুন');
  assert.equal(CONTEXTUAL_PHRASES.ourDepartments.bn, 'আমাদের ডিপার্টমেন্টসমূহ');
  assert.equal(CONTEXTUAL_PHRASES.bookAppointment.bn, 'অ্যাপয়েন্টমেন্ট নিন');
  assert.equal(CONTEXTUAL_PHRASES.checkAvailability.bn, 'অ্যাভেলেবেল সময় দেখুন');
  assert.equal(CONTEXTUAL_PHRASES.viewAppointmentHistory.bn, 'অ্যাপয়েন্টমেন্টের হিস্টোরি দেখুন');
  assert.equal(CONTEXTUAL_PHRASES.viewMedicalReport.bn, 'রিপোর্ট দেখুন');
  assert.equal(CONTEXTUAL_PHRASES.doctorChamberTime.bn, 'ডাক্তারের চেম্বারের সময়');
  assert.equal(CONTEXTUAL_PHRASES.emergencyServices.bn, 'জরুরি চিকিৎসাসেবা');
  assert.equal(CONTEXTUAL_PHRASES.diagnosticServices.bn, 'রোগ নির্ণয় সেবা');
  assert.equal(CONTEXTUAL_PHRASES.exploreServices.bn, 'আমাদের সেবাগুলো সম্পর্কে জানুন');
  assert.equal(CONTEXTUAL_PHRASES.selectDepartment.bn, 'আপনার ডিপার্টমেন্ট নির্বাচন করুন');
  assert.equal(CONTEXTUAL_PHRASES.noAvailableSlots.bn, 'বর্তমানে কোনো অ্যাভেলেবেল স্লট নেই');
});

test('pickLang and day/chamber helpers localize accurately in EN and BN', () => {
  assert.equal(pickLang('en', 'Home', 'হোম'), 'Home');
  assert.equal(pickLang('bn', 'Home', 'হোম'), 'হোম');

  assert.equal(localizeDay('Sat', 'en'), 'Sat');
  assert.equal(localizeDay('Sat', 'bn'), 'শনি');
  assert.equal(localizeDay('Thu', 'bn'), 'বৃহস্পতি');

  assert.equal(formatChamberSummaryLocalized(['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'], 'en'), 'Daily (Sat – Fri)');
  assert.equal(formatChamberSummaryLocalized(['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'], 'bn'), 'প্রতিদিন (শনি – শুক্র)');
  assert.equal(formatChamberSummaryLocalized(['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'], 'bn'), 'শনি – বৃহস্পতি');
  assert.equal(formatChamberSummaryLocalized(['Sat', 'Tue'], 'bn'), 'শনি, মঙ্গল');
  assert.equal(formatChamberSummaryLocalized([], 'bn'), 'অ্যাপয়েন্টমেন্ট সাপেক্ষে');
});

test('localizes specialties, services, statuses, roles, and categories cleanly', () => {
  assert.equal(localizeSpecialtyName({ slug: 'medicine', name: 'Medicine' }, 'bn'), 'মেডিসিন ডিপার্টমেন্ট');
  assert.equal(localizeSpecialtyName('Medicine & Diabetes Specialist', 'bn'), 'মেডিসিন ও ডায়াবেটিস বিশেষজ্ঞ চিকিৎসক');
  assert.ok(localizeSpecialtyDesc({ slug: 'ent', shortDesc: 'ENT care' }, 'bn').includes('নাক, কান'));

  assert.equal(localizeServiceName({ slug: 'pathology', name: 'Pathology' }, 'bn'), 'প্যাথলজি ও Laboratory');
  assert.equal(localizeServiceName({ slug: 'pharmacy', name: 'Pharmacy' }, 'bn'), '২৪/৭ ফার্মেসি');
  assert.ok(localizeServiceSummary({ slug: 'emergency-care', summary: 'Emergency' }, 'bn').includes('জরুরি চিকিৎসাসেবা'));

  assert.equal(localizeAppointmentStatus('Confirmed', 'bn'), 'কনফার্ম হয়েছে');
  assert.equal(localizeDoctorStatus('Active', 'bn'), 'অ্যাভেলেবেল');
  assert.equal(localizeRoleName('super_admin', 'bn'), 'সুপার অ্যাডমিন');
  assert.equal(localizeRoleName('doctor', 'bn'), 'ডাক্তার');
  assert.equal(localizeBlogCategory('New Doctor', 'bn'), 'নতুন ডাক্তার');
  assert.equal(localizeGalleryCategory('Diagnostics', 'bn'), 'রোগ নির্ণয় সেবা');
});

test('readLangCookie parses valid language cookie and defaults safely to en', () => {
  assert.equal(readLangCookie('foo=bar; royal_ui_lang=bn; theme=light'), 'bn');
  assert.equal(readLangCookie('royal_ui_lang=en'), 'en');
  assert.equal(readLangCookie('royal_ui_lang=fr'), 'en');
  assert.equal(readLangCookie(''), 'en');
  assert.equal(readLangCookie(null), 'en');
});
