import type {
  ActivityStatus,
  PlanStatus,
  ScheduleKind,
} from "../types";
import { PLAN_TYPE_PRESETS } from "../types";

type PlanTypePreset = (typeof PLAN_TYPE_PRESETS)[number];

export const en = {
  // App chrome
  "app.name": "Universal Tracker",
  "app.tagline": "Your plans, your pace",
  "app.subtitle":
    "Check off habits every day, watch streaks grow, and keep every plan moving — colorful, clear, and built for consistency.",
  "nav.plans": "Plans",
  "nav.habits": "Habits",
  "nav.calendar": "Calendar",
  "action.checkHabits": "Check habits",
  "action.newPlan": "New plan",
  "common.language": "Language",

  // Statuses & filters
  "filter.all": "all",
  "status.active": "Active",
  "status.paused": "Paused",
  "status.archived": "Archived",
  "status.pending": "Pending",
  "status.completed": "Completed",
  "status.skipped": "Skipped",
  "status.overdue": "Overdue",

  // Common
  "common.task": "Task",
  "common.edit": "Edit",
  "common.pause": "Pause",
  "common.resume": "Resume",
  "common.archive": "Archive",
  "common.delete": "Delete",
  "common.cancel": "Cancel",
  "common.save": "Save",
  "common.add": "Add",
  "common.loading": "Loading…",

  // Home
  "home.dashboard": "Dashboard",
  "home.intro":
    "Build habits, chase goals, run projects — any duration, any schedule. Soft color, strong contrast, easy for anyone to follow.",
  "home.plans": "Plans",
  "home.avg": "Avg",
  "home.emptyTitle": "No plans here yet",
  "home.emptyBody":
    "Pick a color, set any schedule, and start. Designed to feel friendly for first-timers and power users alike.",
  "home.emptyAction": "Create your first plan",

  // Mood strip
  "mood.heading": "Made to feel welcoming",
  "mood.calm": "Calm focus",
  "mood.calmHint": "Teal & sky",
  "mood.warm": "Warm energy",
  "mood.warmHint": "Coral & amber",
  "mood.fresh": "Fresh start",
  "mood.freshHint": "Lime & mint",
  "mood.bright": "Bright day",
  "mood.brightHint": "Rose & cyan",

  // Today page
  "today.title": "Today",
  "today.subtitle": "Due and overdue across active plans",
  "today.doneCount": "{done}/{total} done",
  "today.emptyTitle": "You're clear",
  "today.emptyBody":
    "Nothing due today. Enjoy the slack — or create a plan.",
  "today.needsAttention": "Needs attention ({count})",

  // Habits page
  "habits.title": "Habits",
  "habits.subtitle": "Mark each habit · watch progress update live",
  "habits.newPlan": "New habit plan",
  "habits.todayDone": "Today done",
  "habits.todayProgress": "Today progress",
  "habits.planCount": "Habit plans",
  "habits.hint":
    "Use Completed / Pending / Skipped / Overdue on each habit. The % ring and bars update as soon as you click.",
  "habits.progressByHabit": "Progress by habit",
  "habits.loading": "Loading habits…",
  "habits.emptyTitle": "No habits yet",
  "habits.emptyBody":
    "Create a plan with type Habit (or a daily schedule), add each habit as a task, then mark Completed / Pending / Skipped / Overdue here.",
  "habits.emptyAction": "Create a habit plan",
  "habits.summary": "{done}/{total} done · {streak} day streak · {pct}%",

  // Habit card
  "habit.progress": "Progress",
  "habit.tapToMark": "Tap here to mark {date} completed",
  "habit.dayStreak": "{count} day streak",
  "habit.done": "Done",
  "habit.completion": "Habit completion",
  "habit.stats":
    "{completed} completed · {skipped} skipped · {total} total check-ins · best streak {best}",
  "habit.selectDay": "Select a day, then set status",
  "habit.selectedDay": "Selected day",
  "habit.status": "status",
  "habit.notMarked": "not marked yet — pick a status",
  "habit.timeSpent": "time spent",
  "habit.error": "Could not update habit.",

  // Calendar
  "calendar.hint":
    "Month view of scheduled activities. Dots mark completed, pending, skipped, and overdue items.",
  "calendar.loading": "Loading calendar…",
  "calendar.noActivities": "No scheduled activities.",
  "calendar.prevMonth": "Previous month",
  "calendar.nextMonth": "Next month",

  // Plan detail
  "plan.notFound": "Plan not found",
  "plan.deleted": "It may have been deleted.",
  "plan.backToPlans": "Back to plans",
  "plan.deleteConfirm": "Delete “{title}” and all its history?",
  "plan.openEnded": "open-ended",
  "plan.scheduleSuffix": "{kind} schedule",
  "plan.recentActivity": "Recent activity",
  "plan.noActivity": "No activity logged yet.",
  "plan.ends": "ends {date}",
  "plan.taskOne": "{count} task",
  "plan.taskMany": "{count} tasks",

  // New / edit plan pages
  "planForm.newTitle": "Create a plan",
  "planForm.newSubtitle":
    "Any type, any length, any schedule. End date is optional.",
  "planForm.editTitle": "Edit plan",

  // Plan form
  "form.title": "Title",
  "form.titlePh": "Morning mobility, Ship Q1 launch…",
  "form.description": "Description",
  "form.descriptionPh": "Optional context for this plan",
  "form.type": "Type",
  "form.customTypePh": "Your type label",
  "type.habit": "habit",
  "type.goal": "goal",
  "type.project": "project",
  "type.routine": "routine",
  "type.custom": "custom",
  "form.duration": "Duration",
  "form.start": "Start",
  "form.end": "End",
  "form.noEndDate": "No end date",
  "form.schedule": "Schedule",
  "schedule.daily": "daily",
  "schedule.weekly": "weekly",
  "schedule.monthly": "monthly",
  "schedule.custom": "custom",
  "form.dayOfMonth": "Day of month",
  "form.everyNDays": "Every N days",
  "form.color": "Color",
  "form.colorHint":
    "Pick a bright accent — high-contrast options that stay readable for everyone.",
  "form.colorAria": "Color {color}",
  "form.firstTask": "First task (optional)",
  "form.firstTaskPhHabit":
    "e.g. Meditate 10 minutes (this becomes today’s check-in)",
  "form.firstTaskPh": "e.g. Write for 25 minutes",
  "form.habitTip":
    "Tip: each task is a habit you can mark daily on the Habits page.",
  "form.errorTitleRequired": "Title is required.",
  "form.errorEndBeforeStart":
    "End date must be on or after the start date.",
  "form.errorPickWeekday": "Pick at least one weekday.",
  "form.errorSave": "Could not save plan.",
  "form.saving": "Saving…",
  "form.saveChanges": "Save changes",
  "form.createPlan": "Create plan",

  // Weekdays (index 0 = Sunday … 6 = Saturday)
  "day.0": "Sun",
  "day.1": "Mon",
  "day.2": "Tue",
  "day.3": "Wed",
  "day.4": "Thu",
  "day.5": "Fri",
  "day.6": "Sat",

  // Tasks
  "tasks.title": "Tasks",
  "tasks.subtitle":
    "Activities generated from your schedule for each active task.",
  "tasks.deactivate": "Deactivate",
  "tasks.activate": "Activate",
  "tasks.delete": "Delete task",
  "tasks.empty": "No tasks yet — add one below.",
  "tasks.addPh": "Add a task",

  // Milestones
  "milestones.title": "Milestones",
  "milestones.subtitle": "Measurable checkpoints for this plan.",
  "milestones.target": "Target {date}",
  "milestones.noTargetDate": "No target date",
  "milestones.toggleComplete": "Toggle complete",
  "milestones.delete": "Delete milestone",
  "milestones.empty": "No milestones yet.",
  "milestones.titlePh": "Milestone title",
  "milestones.targetValuePh": "Target value",
  "milestones.unitPh": "Unit",
  "milestones.add": "Add milestone",

  // Activity row
  "activity.skip": "Skip",
  "activity.reset": "Reset",
  "activity.note": "Note",
  "activity.notePh": "Personal note for this activity",

  // Habit progress chart
  "chart.overall": "Overall progress",
  "chart.planned": "Planned pace",
  "chart.actual": "Completed",
  "chart.days": "{done} of {total} days",
  "chart.left": "{count} days left",
  "chart.noDays": "No scheduled days in this range.",

  // Timeline
  "timeline.title": "Timeline",
  "timeline.empty": "No activity yet.",

  // Backup
  "backup.title": "Backup",
  "backup.subtitle":
    "Export or restore all plans, tasks, logs, and milestones as JSON.",
  "backup.export": "Export JSON",
  "backup.import": "Import JSON",
  "backup.downloaded": "Backup downloaded.",
  "backup.imported": "Backup imported. Refreshing…",
  "backup.failed": "Import failed.",

  // Session timer
  "session.start": "Start timer",
  "session.running": "running",
  "session.paused": "paused",
  "session.goal": "{duration} goal",
  "session.pause": "Pause",
  "session.resume": "Resume",
  "session.edit": "Edit",
  "session.cancel": "Cancel",
  "session.save": "Save",
  "session.spent": "time spent",
  "session.target": "target",
  "session.error": "Timer update failed.",
  "session.unitH": "h",
  "session.unitM": "m",
  "session.unitS": "s",
  "session.hours": "Hours",
  "session.minutes": "Minutes",
  "session.seconds": "Seconds",

  // Duration units
  "unit.hour": "h",
  "unit.minute": "min",
  "unit.underMinute": "<1 min",
} as const;

export type MessageKey = keyof typeof en;

export const fa: Record<MessageKey, string> = {
  // App chrome
  "app.name": "ردیاب همه‌کاره",
  "app.tagline": "برنامه‌های تو، با ریتم خودت",
  "app.subtitle":
    "عادت‌های هر روز را تیک بزن، رشد زنجیره‌ها را ببین و همهٔ برنامه‌ها را پیش ببر — رنگارنگ، واضح و ساخته‌شده برای تداوم.",
  "nav.plans": "برنامه‌ها",
  "nav.habits": "عادت‌ها",
  "nav.calendar": "تقویم",
  "action.checkHabits": "بررسی عادت‌ها",
  "action.newPlan": "برنامهٔ جدید",
  "common.language": "زبان",

  // Statuses & filters
  "filter.all": "همه",
  "status.active": "فعال",
  "status.paused": "متوقف",
  "status.archived": "بایگانی",
  "status.pending": "در انتظار",
  "status.completed": "تکمیل‌شده",
  "status.skipped": "ردشده",
  "status.overdue": "عقب‌افتاده",

  // Common
  "common.task": "کار",
  "common.edit": "ویرایش",
  "common.pause": "مکث",
  "common.resume": "ادامه",
  "common.archive": "بایگانی",
  "common.delete": "حذف",
  "common.cancel": "لغو",
  "common.save": "ذخیره",
  "common.add": "افزودن",
  "common.loading": "در حال بارگذاری…",

  // Home
  "home.dashboard": "داشبورد",
  "home.intro":
    "عادت بساز، هدف تعقیب کن، پروژه پیش ببر — با هر مدت و هر زمان‌بندی. رنگ‌های ملایم، کنتراست قوی و ساده برای همه.",
  "home.plans": "برنامه‌ها",
  "home.avg": "میانگین",
  "home.emptyTitle": "هنوز برنامه‌ای اینجا نیست",
  "home.emptyBody":
    "یک رنگ انتخاب کن، هر زمان‌بندی‌ای تنظیم کن و شروع کن. برای تازه‌کارها و حرفه‌ای‌ها دوستانه طراحی شده.",
  "home.emptyAction": "اولین برنامه‌ات را بساز",

  // Mood strip
  "mood.heading": "ساخته شده برای حس خوب",
  "mood.calm": "تمرکز آرام",
  "mood.calmHint": "فیروزه‌ای و آبی",
  "mood.warm": "انرژی گرم",
  "mood.warmHint": "مرجانی و کهربایی",
  "mood.fresh": "شروع تازه",
  "mood.freshHint": "لیمویی و نعنایی",
  "mood.bright": "روز روشن",
  "mood.brightHint": "رز و فیروزه‌ای",

  // Today page
  "today.title": "امروز",
  "today.subtitle": "موارد سررسید و عقب‌افتاده در برنامه‌های فعال",
  "today.doneCount": "{done}/{total} انجام شد",
  "today.emptyTitle": "همه‌چیز مرتب است",
  "today.emptyBody":
    "امروز چیزی سررسید نشده. از فرصت لذت ببر — یا یک برنامه بساز.",
  "today.needsAttention": "نیازمند توجه ({count})",

  // Habits page
  "habits.title": "عادت‌ها",
  "habits.subtitle": "هر عادت را علامت بزن · پیشرفت را زنده ببین",
  "habits.newPlan": "برنامهٔ عادت جدید",
  "habits.todayDone": "انجام‌شدهٔ امروز",
  "habits.todayProgress": "پیشرفت امروز",
  "habits.planCount": "برنامه‌های عادت",
  "habits.hint":
    "برای هر عادت از تکمیل‌شده / در انتظار / ردشده / عقب‌افتاده استفاده کن. حلقهٔ درصد و نوارها بلافاصله به‌روز می‌شوند.",
  "habits.progressByHabit": "پیشرفت بر اساس عادت",
  "habits.loading": "در حال بارگذاری عادت‌ها…",
  "habits.emptyTitle": "هنوز عادتی نیست",
  "habits.emptyBody":
    "یک برنامه از نوع عادت (یا با زمان‌بندی روزانه) بساز، هر عادت را به‌عنوان یک کار اضافه کن، سپس اینجا تکمیل‌شده / در انتظار / ردشده / عقب‌افتاده را علامت بزن.",
  "habits.emptyAction": "ساخت برنامهٔ عادت",
  "habits.summary": "{done}/{total} انجام شد · زنجیرهٔ {streak} روز · {pct}٪",

  // Habit card
  "habit.progress": "پیشرفت",
  "habit.tapToMark": "برای تکمیل {date} اینجا بزن",
  "habit.dayStreak": "زنجیرهٔ {count} روز",
  "habit.done": "انجام شد",
  "habit.completion": "تکمیل عادت",
  "habit.stats":
    "{completed} تکمیل · {skipped} رد شده · {total} ثبت در مجموع · بهترین زنجیره {best}",
  "habit.selectDay": "یک روز انتخاب کن، سپس وضعیت را تعیین کن",
  "habit.selectedDay": "روز انتخاب‌شده",
  "habit.status": "وضعیت",
  "habit.notMarked": "هنوز علامت‌گذاری نشده — یک وضعیت انتخاب کن",
  "habit.timeSpent": "زمان صرف‌شده",
  "habit.error": "به‌روزرسانی عادت ممکن نشد.",

  // Calendar
  "calendar.hint":
    "نمای ماهانهٔ فعالیت‌های برنامه‌ریزی‌شده. نقطه‌ها موارد تکمیل‌شده، در انتظار، ردشده و عقب‌افتاده را نشان می‌دهند.",
  "calendar.loading": "در حال بارگذاری تقویم…",
  "calendar.noActivities": "فعالیت برنامه‌ریزی‌شده‌ای نیست.",
  "calendar.prevMonth": "ماه قبل",
  "calendar.nextMonth": "ماه بعد",

  // Plan detail
  "plan.notFound": "برنامه پیدا نشد",
  "plan.deleted": "ممکن است حذف شده باشد.",
  "plan.backToPlans": "بازگشت به برنامه‌ها",
  "plan.deleteConfirm": "«{title}» و همهٔ تاریخچه‌اش حذف شود؟",
  "plan.openEnded": "بدون تاریخ پایان",
  "plan.scheduleSuffix": "زمان‌بندی {kind}",
  "plan.recentActivity": "فعالیت‌های اخیر",
  "plan.noActivity": "هنوز فعالیتی ثبت نشده.",
  "plan.ends": "پایان {date}",
  "plan.taskOne": "{count} کار",
  "plan.taskMany": "{count} کار",

  // New / edit plan pages
  "planForm.newTitle": "ساخت برنامه",
  "planForm.newSubtitle":
    "هر نوع، هر طول، هر زمان‌بندی. تاریخ پایان اختیاری است.",
  "planForm.editTitle": "ویرایش برنامه",

  // Plan form
  "form.title": "عنوان",
  "form.titlePh": "ورزش صبحگاهی، اتمام پروژهٔ بهار…",
  "form.description": "توضیحات",
  "form.descriptionPh": "توضیح اختیاری برای این برنامه",
  "form.type": "نوع",
  "form.customTypePh": "برچسب نوع دلخواه",
  "type.habit": "عادت",
  "type.goal": "هدف",
  "type.project": "پروژه",
  "type.routine": "روتین",
  "type.custom": "سفارشی",
  "form.duration": "مدت",
  "form.start": "شروع",
  "form.end": "پایان",
  "form.noEndDate": "بدون تاریخ پایان",
  "form.schedule": "زمان‌بندی",
  "schedule.daily": "روزانه",
  "schedule.weekly": "هفتگی",
  "schedule.monthly": "ماهانه",
  "schedule.custom": "سفارشی",
  "form.dayOfMonth": "روز ماه",
  "form.everyNDays": "هر چند روز یک‌بار",
  "form.color": "رنگ",
  "form.colorHint":
    "یک رنگ روشن انتخاب کن — گزینه‌های پرکنتراست که برای همه خوانا می‌مانند.",
  "form.colorAria": "رنگ {color}",
  "form.firstTask": "اولین کار (اختیاری)",
  "form.firstTaskPhHabit":
    "مثلاً ۱۰ دقیقه مدیتیشن (این می‌شود ثبت امروز)",
  "form.firstTaskPh": "مثلاً ۲۵ دقیقه نوشتن",
  "form.habitTip":
    "نکته: هر کار یک عادت است که می‌توانی روزانه در صفحهٔ عادت‌ها علامت بزنی.",
  "form.errorTitleRequired": "عنوان الزامی است.",
  "form.errorEndBeforeStart":
    "تاریخ پایان باید برابر یا بعد از تاریخ شروع باشد.",
  "form.errorPickWeekday": "حداقل یک روز هفته انتخاب کن.",
  "form.errorSave": "ذخیرهٔ برنامه ممکن نشد.",
  "form.saving": "در حال ذخیره…",
  "form.saveChanges": "ذخیرهٔ تغییرات",
  "form.createPlan": "ساخت برنامه",

  // Weekdays (index 0 = Sunday … 6 = Saturday)
  "day.0": "یکشنبه",
  "day.1": "دوشنبه",
  "day.2": "سه‌شنبه",
  "day.3": "چهارشنبه",
  "day.4": "پنجشنبه",
  "day.5": "جمعه",
  "day.6": "شنبه",

  // Tasks
  "tasks.title": "کارها",
  "tasks.subtitle":
    "فعالیت‌های تولیدشده از زمان‌بندی برای هر کار فعال.",
  "tasks.deactivate": "غیرفعال‌سازی",
  "tasks.activate": "فعال‌سازی",
  "tasks.delete": "حذف کار",
  "tasks.empty": "هنوز کاری نیست — پایین یکی اضافه کن.",
  "tasks.addPh": "افزودن کار",

  // Milestones
  "milestones.title": "نقاط عطف",
  "milestones.subtitle": "نقاط بررسی قابل‌اندازه‌گیری برای این برنامه.",
  "milestones.target": "هدف {date}",
  "milestones.noTargetDate": "بدون تاریخ هدف",
  "milestones.toggleComplete": "تغییر وضعیت تکمیل",
  "milestones.delete": "حذف نقطهٔ عطف",
  "milestones.empty": "هنوز نقطهٔ عطفی نیست.",
  "milestones.titlePh": "عنوان نقطهٔ عطف",
  "milestones.targetValuePh": "مقدار هدف",
  "milestones.unitPh": "واحد",
  "milestones.add": "افزودن نقطهٔ عطف",

  // Activity row
  "activity.skip": "رد کردن",
  "activity.reset": "بازنشانی",
  "activity.note": "یادداشت",
  "activity.notePh": "یادداشت شخصی برای این فعالیت",

  // Habit progress chart
  "chart.overall": "پیشرفت کلی",
  "chart.planned": "ریتم برنامه‌ریزی‌شده",
  "chart.actual": "تکمیل‌شده",
  "chart.days": "{done} از {total} روز",
  "chart.left": "{count} روز باقی مانده",
  "chart.noDays": "روز برنامه‌ریزی‌شده‌ای در این بازه نیست.",

  // Timeline
  "timeline.title": "خط زمانی",
  "timeline.empty": "هنوز فعالیتی نیست.",

  // Backup
  "backup.title": "پشتیبان‌گیری",
  "backup.subtitle":
    "همهٔ برنامه‌ها، کارها، ثبت‌ها و نقاط عطف را به‌صورت JSON برون‌بری یا بازیابی کن.",
  "backup.export": "برون‌بری JSON",
  "backup.import": "درون‌ریزی JSON",
  "backup.downloaded": "نسخهٔ پشتیبان دانلود شد.",
  "backup.imported": "نسخهٔ پشتیبان وارد شد. در حال تازه‌سازی…",
  "backup.failed": "درون‌ریزی ناموفق بود.",

  // Session timer
  "session.start": "شروع تایمر",
  "session.running": "در حال اجرا",
  "session.paused": "متوقف‌شده",
  "session.goal": "هدف {duration}",
  "session.pause": "مکث",
  "session.resume": "ادامه",
  "session.edit": "ویرایش",
  "session.cancel": "لغو",
  "session.save": "ذخیره",
  "session.spent": "زمان صرف‌شده",
  "session.target": "هدف",
  "session.error": "به‌روزرسانی تایمر ناموفق بود.",
  "session.unitH": "ساعت",
  "session.unitM": "دقیقه",
  "session.unitS": "ثانیه",
  "session.hours": "ساعت",
  "session.minutes": "دقیقه",
  "session.seconds": "ثانیه",

  // Duration units
  "unit.hour": "ساعت",
  "unit.minute": "دقیقه",
  "unit.underMinute": "کمتر از ۱ دقیقه",
};

// Lookup maps so components can translate dynamic enum values.
export const ACTIVITY_STATUS_KEY: Record<ActivityStatus, MessageKey> = {
  pending: "status.pending",
  completed: "status.completed",
  skipped: "status.skipped",
  overdue: "status.overdue",
};

export const PLAN_STATUS_KEY: Record<PlanStatus, MessageKey> = {
  active: "status.active",
  paused: "status.paused",
  archived: "status.archived",
};

export const SCHEDULE_KIND_KEY: Record<ScheduleKind, MessageKey> = {
  daily: "schedule.daily",
  weekly: "schedule.weekly",
  monthly: "schedule.monthly",
  custom: "schedule.custom",
};

export const PLAN_TYPE_PRESET_KEY: Record<PlanTypePreset, MessageKey> = {
  habit: "type.habit",
  goal: "type.goal",
  project: "type.project",
  routine: "type.routine",
  custom: "type.custom",
};
