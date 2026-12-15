export type Lang = 'ar' | 'en';
export type Entry = { ar: string; en: string };

/** One catalog for UI text and API error codes. A completeness test requires AR and EN for every key (T-00-6). */
export const catalog = {
  'app.name': { ar: 'أصول جيو', en: 'GeoAssets' },
  'nav.assets': { ar: 'الأصول', en: 'Assets' },
  'nav.map': { ar: 'الخريطة', en: 'Map' },
  'nav.dashboard': { ar: 'لوحة المؤشرات', en: 'Dashboard' },
  'nav.categories': { ar: 'التصنيفات', en: 'Categories' },
  'nav.users': { ar: 'المستخدمون', en: 'Users' },
  'nav.logout': { ar: 'تسجيل الخروج', en: 'Sign out' },
  'lang.switch': { ar: 'English', en: 'العربية' },
  'common.save': { ar: 'حفظ', en: 'Save' },
  'common.cancel': { ar: 'إلغاء', en: 'Cancel' },
  'common.close': { ar: 'إغلاق', en: 'Close' },
  'common.loading': { ar: 'جارٍ التحميل…', en: 'Loading…' },
  'shell.welcome': { ar: 'مرحبًا بك في أصول جيو', en: 'Welcome to GeoAssets' },
  'shell.stub': { ar: 'هذه الشاشة قيد التنفيذ.', en: 'This screen is under construction.' },
  'filters.invalid_range': { ar: 'تاريخ البداية يجب ألا يتجاوز تاريخ النهاية.', en: 'The start date must not be after the end date.' },
  // API error codes (spec §4.1/§4.2): stable codes, translated here; server text is never shown
  'error.generic': { ar: 'حدث خطأ غير متوقع.', en: 'Something went wrong.' },
  'error.internal': { ar: 'حدث خطأ غير متوقع.', en: 'Something went wrong.' },
  'error.network': { ar: 'تعذر الاتصال بالخادم.', en: 'Cannot reach the server.' },
  'error.invalid_credentials': { ar: 'اسم المستخدم أو كلمة المرور غير صحيحة.', en: 'Incorrect username or password.' },
  'error.too_many_attempts': { ar: 'محاولات كثيرة. حاول لاحقًا.', en: 'Too many attempts. Try again later.' },
  'error.validation': { ar: 'تحقق من الحقول المحددة.', en: 'Check the highlighted fields.' },
  'error.username_taken': { ar: 'اسم المستخدم مستخدم بالفعل.', en: 'That username is already taken.' },
  'error.version_conflict': { ar: 'تم تعديل هذا السجل من مستخدم آخر.', en: 'This record was changed by someone else.' },
  'error.last_admin': { ar: 'لا يمكن إزالة آخر مسؤول نشط.', en: 'The last active Admin cannot be removed.' },
  'error.self_change': { ar: 'لا يمكنك تغيير حسابك بهذه الطريقة.', en: 'You cannot change your own account this way.' },
  'error.weak_password': { ar: 'كلمة المرور ضعيفة (15 حرفًا على الأقل).', en: 'Password is too weak (15 characters minimum).' },
  'error.name_taken': { ar: 'الاسم مستخدم بالفعل.', en: 'That name is already used.' },
  'error.category_in_use': { ar: 'التصنيف مرتبط بأصول ولا يمكن حذفه.', en: 'The category is linked to assets and cannot be deleted.' },
  'error.invalid_range': { ar: 'نطاق التاريخ غير صحيح.', en: 'The date range is invalid.' },
  'error.not_found': { ar: 'غير موجود.', en: 'Not found.' },
  'error.outside_ksa': { ar: 'الموقع خارج حدود المملكة العربية السعودية.', en: 'The location is outside Saudi Arabia.' },
  'error.nearby_assets': { ar: 'توجد أصول قريبة من نفس التصنيف.', en: 'Nearby assets of the same category exist.' },
  'error.image_type': { ar: 'نوع الصورة غير مدعوم (JPG أو PNG).', en: 'Unsupported image type (JPG or PNG).' },
  'error.image_size': { ar: 'حجم الصورة يتجاوز 5 ميغابايت.', en: 'The image exceeds 5 MB.' },
  'error.forbidden': { ar: 'ليست لديك صلاحية لهذا الإجراء.', en: 'You do not have permission for this action.' },
  'error.csrf': { ar: 'تعذر التحقق من الطلب. أعد تحميل الصفحة.', en: 'The request could not be verified. Reload the page.' },
  'error.unauthenticated': { ar: 'انتهت الجلسة. سجّل الدخول من جديد.', en: 'Your session ended. Please sign in again.' },
} as const satisfies Record<string, Entry>;

export type Key = keyof typeof catalog;
