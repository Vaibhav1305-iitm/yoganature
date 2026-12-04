"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  BookOpen,
  HeartHandshake,
  Image as ImageIcon,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquare,
  Play,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import type { AdminSnapshot } from "@/lib/admin-snapshot";
import type { CourseFullRecord } from "@/lib/courses";
import { CommunitySection } from "./CommunitySection";
import { ConsultationsSection } from "./ConsultationsSection";
import { CourseEditorSheet } from "./CourseEditorSheet";
import { CoursesSection } from "./CoursesSection";
import { CreateCourseModal } from "./CreateCourseModal";
import { DashboardSection } from "./DashboardSection";
import { EnrollmentsSection } from "./EnrollmentsSection";
import { MediaSection } from "./MediaSection";
import { TopicsSection } from "./TopicsSection";

type TabId =
  | "dashboard"
  | "courses"
  | "enrollments"
  | "topics"
  | "media"
  | "consultations"
  | "community";

export function AdminWorkspace({ initialData }: { initialData: AdminSnapshot }) {
  const router = useRouter();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [drawerCollapsed, setDrawerCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [courses, setCourses] = useState(initialData.courses);
  const [instructors, setInstructors] = useState(initialData.instructors);
  const [enrollments, setEnrollments] = useState(initialData.enrollments);
  const [articles, setArticles] = useState(initialData.articles);
  const [media, setMedia] = useState(initialData.media);
  const [consultations, setConsultations] = useState(initialData.consultations);
  const [guestbook, setGuestbook] = useState(initialData.guestbook);
  const [contacts, setContacts] = useState(initialData.contacts);

  const [editingCourseId, setEditingCourseId] = useState<number | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function showToast(msg: string) {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2600);
  }

  function handleSearchChange(val: string) {
    setSearchQuery(val);
    if (val.trim() && activeTab === "dashboard") {
      setActiveTab("courses");
    }
  }

  function handleNavigate(tab: string) {
    setActiveTab(tab as TabId);
    setMobileNavOpen(false);
  }

  function handleCourseUpdated(updated: CourseFullRecord) {
    setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  }

  function handleCourseCreated(created: CourseFullRecord) {
    setCourses((prev) => [created, ...prev]);
    setActiveTab("courses");
  }

  function handleCourseDeleted(deletedId: number) {
    setCourses((prev) => prev.filter((c) => c.id !== deletedId));
  }

  async function handleSignOut() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const editingCourse =
    editingCourseId !== null
      ? courses.find((c) => c.id === editingCourseId) ?? null
      : null;

  const pendingConsultCount = consultations.filter((c) => c.status === "pending").length;
  const pendingEnrollCount = enrollments.filter(
    (e) => e.enrollmentStatus === "inquiry" || e.enrollmentStatus === "pending_payment"
  ).length;

  const NAV_ITEMS: Array<{
    id: TabId;
    label: string;
    icon: typeof LayoutGrid;
    badge?: string | number;
    badgeTone?: "warn" | "bad";
  }> = [
    { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
    { id: "courses", label: "Courses", icon: Play, badge: courses.length },
    {
      id: "enrollments",
      label: "Enrollments",
      icon: Users,
      badge: pendingEnrollCount > 0 ? pendingEnrollCount : undefined,
      badgeTone: "warn",
    },
    { id: "topics", label: "Topics & Articles", icon: BookOpen, badge: articles.length },
    { id: "media", label: "Gallery & Products", icon: ImageIcon },
    {
      id: "consultations",
      label: "Healing Help",
      icon: HeartHandshake,
      badge: pendingConsultCount > 0 ? pendingConsultCount : undefined,
      badgeTone: "bad",
    },
    { id: "community", label: "Guestbook & Inbox", icon: MessageSquare },
  ];

  function handleToggleDrawer() {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setMobileNavOpen((prev) => !prev);
    } else {
      setDrawerCollapsed((prev) => !prev);
    }
  }

  return (
    <div data-theme={theme} className="yn-admin flex h-dvh flex-col overflow-hidden">
      {/* Frosted Sticky Top Bar */}
      <header className="yn-frosted-bar z-40 flex h-14 shrink-0 items-center justify-between gap-4 border-b px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={handleToggleDrawer}
            className="yn-icon-btn inline-flex h-9 w-9 items-center justify-center"
            aria-label="Toggle navigation drawer"
            title="Toggle menu drawer"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2.5">
            <div
              className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold"
              style={{
                background: "var(--yn-btn-primary-bg)",
                color: "var(--yn-btn-primary-text)",
              }}
            >
              Y
            </div>
            <span className="text-sm font-semibold tracking-tight">YogaNature</span>
            <span
              className="rounded px-1.5 py-0.5 text-xs font-medium"
              style={{ background: "var(--yn-chip-bg)", color: "var(--yn-text-2)" }}
            >
              Admin
            </span>
          </div>
        </div>

        {/* Center Search Pill */}
        <div
          className="mx-4 hidden h-9 max-w-md flex-1 items-center gap-2 rounded-full border px-3.5 md:flex"
          style={{ background: "var(--yn-surface-2)", borderColor: "var(--yn-border)" }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: "var(--yn-text-3)" }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search courses, /topics/yoga, students"
            className="w-full bg-transparent text-xs focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              style={{ color: "var(--yn-text-3)" }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-opacity hover:opacity-90"
            style={{
              background: "var(--yn-btn-primary-bg)",
              color: "var(--yn-btn-primary-text)",
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create</span>
          </button>

          <div
            className="inline-flex rounded-full border p-0.5 text-xs font-medium"
            style={{ background: "var(--yn-surface-2)", borderColor: "var(--yn-border)" }}
          >
            <button
              type="button"
              onClick={() => setTheme("light")}
              className="rounded-full px-2.5 py-1"
              style={
                theme === "light"
                  ? {
                      background: "var(--yn-surface)",
                      color: "var(--yn-text)",
                      boxShadow: "var(--yn-shadow-sm)",
                    }
                  : { color: "var(--yn-text-2)" }
              }
            >
              Light
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className="rounded-full px-2.5 py-1"
              style={
                theme === "dark"
                  ? {
                      background: "var(--yn-surface)",
                      color: "var(--yn-text)",
                      boxShadow: "var(--yn-shadow-sm)",
                    }
                  : { color: "var(--yn-text-2)" }
              }
            >
              Dark
            </button>
          </div>

          <div
            title={initialData.adminEmail}
            className="hidden h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold sm:flex"
            style={{
              background: "var(--yn-surface-2)",
              borderColor: "var(--yn-border)",
            }}
          >
            {initialData.adminEmail.charAt(0).toUpperCase()}
          </div>

          <button
            type="button"
            onClick={() => void handleSignOut()}
            title="Sign out"
            aria-label="Sign out"
            className="hidden h-8 items-center gap-1 rounded-full border px-2.5 text-xs font-medium sm:inline-flex"
            style={{
              background: "var(--yn-surface-2)",
              borderColor: "var(--yn-border)",
              color: "var(--yn-text-2)",
            }}
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Main Split (Single Scrollable Workspace) */}
      <div className="mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 overflow-hidden">
        {mobileNavOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            onClick={() => setMobileNavOpen(false)}
          />
        )}

        {/* Left Collapsible Drawer */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex shrink-0 flex-col justify-between overflow-y-auto overscroll-contain border-r p-3 transition-all duration-200 lg:static lg:translate-x-0 ${
            mobileNavOpen ? "translate-x-0 w-60" : "-translate-x-full w-60"
          } ${drawerCollapsed ? "lg:w-[72px] lg:px-2" : "lg:w-60"}`}
          style={{ background: "var(--yn-surface)", borderColor: "var(--yn-border)" }}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2.5 py-2 lg:hidden">
              <span className="text-sm font-semibold">Navigation</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="px-2 py-1 text-xs"
                style={{ color: "var(--yn-text-2)" }}
              >
                Close
              </button>
            </div>

            {!drawerCollapsed ? (
              <Link
                href="/topics/yoga"
                target="_blank"
                className="flex items-center justify-between rounded-xl px-2.5 py-2 transition-opacity hover:opacity-90"
                style={{ background: "var(--yn-surface-2)" }}
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold">yoganature.net</div>
                  <div className="truncate text-xs" style={{ color: "var(--yn-text-3)" }}>
                    View /topics/yoga
                  </div>
                </div>
                <span className="text-xs font-medium" style={{ color: "var(--yn-text-2)" }}>
                  ↗
                </span>
              </Link>
            ) : (
              <Link
                href="/topics/yoga"
                target="_blank"
                title="View live /topics/yoga"
                className="hidden h-10 w-full items-center justify-center rounded-xl text-xs font-semibold lg:flex"
                style={{ background: "var(--yn-surface-2)" }}
              >
                ↗
              </Link>
            )}

            <nav className="space-y-0.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-active={active}
                    title={drawerCollapsed ? item.label : undefined}
                    onClick={() => handleNavigate(item.id)}
                    className={`yn-nav-btn relative flex w-full items-center py-2 text-xs ${
                      drawerCollapsed
                        ? "justify-between px-3 lg:justify-center lg:px-0 lg:py-2.5"
                        : "justify-between px-3"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className={drawerCollapsed ? "lg:hidden" : ""}>
                        {item.label}
                      </span>
                    </span>

                    {item.badge !== undefined && (
                      <span
                        className={`rounded px-1.5 py-0.5 text-xs font-medium ${
                          drawerCollapsed ? "lg:hidden" : ""
                        }`}
                        style={
                          item.badgeTone === "bad"
                            ? { background: "var(--yn-bad-bg)", color: "var(--yn-bad-text)" }
                            : item.badgeTone === "warn"
                              ? { background: "var(--yn-warn-bg)", color: "var(--yn-warn-text)" }
                              : { color: "var(--yn-text-3)" }
                        }
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div
            className="space-y-1 border-t pt-3 pb-12 text-xs lg:pb-12"
            style={{ borderColor: "var(--yn-border)" }}
          >
            {!drawerCollapsed && (
              <div
                className="flex items-center justify-between px-3 py-1.5"
                style={{ color: "var(--yn-text-3)" }}
              >
                <span className="truncate">{initialData.adminEmail}</span>
              </div>
            )}
            <button
              type="button"
              data-active="false"
              title="Sign out"
              onClick={() => void handleSignOut()}
              className={`yn-nav-btn flex w-full items-center gap-2 py-2 text-left ${
                drawerCollapsed ? "px-3 lg:justify-center lg:px-0" : "px-3"
              }`}
              style={{ color: "var(--yn-text-2)" }}
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span className={drawerCollapsed ? "lg:hidden" : ""}>Sign out</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace (Single Clean Scroll Container) */}
        <main className="min-w-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
          <div className="space-y-6">
          {activeTab === "dashboard" && (
            <DashboardSection
              data={{
                ...initialData,
                courses,
                instructors,
                enrollments,
                articles,
                media,
                consultations,
                guestbook,
                contacts,
              }}
              onNavigate={handleNavigate}
              onEditCourse={(id) => setEditingCourseId(id)}
            />
          )}

          {activeTab === "courses" && (
            <CoursesSection
              courses={courses}
              searchQuery={searchQuery}
              onEditCourse={(id) => setEditingCourseId(id)}
              onOpenCreate={() => setCreateOpen(true)}
              onCourseUpdated={handleCourseUpdated}
              onToast={showToast}
            />
          )}

          {activeTab === "enrollments" && (
            <EnrollmentsSection
              enrollments={enrollments}
              instructors={instructors}
              courses={courses}
              searchQuery={searchQuery}
              onEnrollmentsChange={setEnrollments}
              onInstructorsChange={setInstructors}
              onToast={showToast}
            />
          )}

          {activeTab === "topics" && (
            <TopicsSection
              articles={articles}
              searchQuery={searchQuery}
              onArticlesChange={setArticles}
              onToast={showToast}
            />
          )}

          {activeTab === "media" && (
            <MediaSection
              items={media}
              onItemsChange={setMedia}
              onToast={showToast}
            />
          )}

          {activeTab === "consultations" && (
            <ConsultationsSection
              consultations={consultations}
              searchQuery={searchQuery}
              onConsultationsChange={setConsultations}
              onToast={showToast}
            />
          )}

          {activeTab === "community" && (
            <CommunitySection
              guestbook={guestbook}
              contacts={contacts}
              shares={initialData.shares}
              searchQuery={searchQuery}
              onGuestbookChange={setGuestbook}
              onContactsChange={setContacts}
              onToast={showToast}
            />
          )}
          </div>
        </main>
      </div>

      {/* Course Details, Card Image, Curriculum & Batches Sheet */}
      <CourseEditorSheet
        course={editingCourse}
        instructors={instructors}
        onClose={() => setEditingCourseId(null)}
        onUpdated={handleCourseUpdated}
        onDeleted={handleCourseDeleted}
        onToast={showToast}
      />

      {/* New Course Modal */}
      <CreateCourseModal
        open={createOpen}
        instructors={instructors}
        onClose={() => setCreateOpen(false)}
        onCreated={handleCourseCreated}
        onToast={showToast}
      />

      {/* Toast */}
      {toastMsg && (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-50 rounded-lg px-4 py-2.5 text-xs font-medium shadow-lg"
          style={{
            background: "var(--yn-btn-primary-bg)",
            color: "var(--yn-btn-primary-text)",
          }}
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
