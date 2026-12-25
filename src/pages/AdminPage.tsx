import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  FolderKanban,
  Globe,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Search,
  Share2,
  Trash2,
  Upload,
  Wrench,
  Building2,
  Phone,
} from 'lucide-react';
import type {
  EnquiryRecord,
  PageRoute,
  PolicyItem,
  ProjectItem,
  ServiceItem,
  SiteContent,
} from '../types/site';
import { DEFAULT_SITE_CONTENT } from '../data/defaultContent';
import { safeImageSrc } from '../utils/whatsapp';

interface AdminPageProps {
  content: SiteContent;
  onSaveContent: (next: SiteContent) => void;
  onResetContent: () => void;
  onNavigate: (route: PageRoute) => void;
}

type AdminTab =
  | 'enquiries'
  | 'homepage'
  | 'company'
  | 'services'
  | 'projects'
  | 'policies'
  | 'contact'
  | 'seo'
  | 'backup';

const ADMIN_TABS: Array<{ id: AdminTab; label: string; icon: typeof Inbox }> = [
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
  { id: 'homepage', label: 'Homepage', icon: LayoutDashboard },
  { id: 'company', label: 'Company', icon: Building2 },
  { id: 'services', label: 'Services', icon: Wrench },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'policies', label: 'Policies', icon: FileText },
  { id: 'contact', label: 'Contact & Social', icon: Phone },
  { id: 'seo', label: 'SEO Settings', icon: Globe },
  { id: 'backup', label: 'Export & Reset', icon: Download },
];

export function AdminPage({
  content,
  onSaveContent,
  onResetContent,
  onNavigate,
}: AdminPageProps) {
  // Token stays strictly in React memory (never persisted to localStorage)
  const [authToken, setAuthToken] = useState<string>('');
  const [authStatusLoading, setAuthStatusLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('enquiries');
  const [draft, setDraft] = useState<SiteContent>(() => structuredClone(content));
  const [saveNotice, setSaveNotice] = useState('');

  // Enquiries state (server API)
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);
  const [enquiriesError, setEnquiriesError] = useState('');
  const [enquirySearch, setEnquirySearch] = useState('');
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState<'all' | 'new' | 'reviewed' | 'responded'>('all');

  useEffect(() => {
    setDraft(structuredClone(content));
  }, [content]);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: { needsSetup?: boolean; envConfigured?: boolean }) => {
        if (!active) return;
        setNeedsSetup(Boolean(data.needsSetup));
        setEnvConfigured(Boolean(data.envConfigured));
      })
      .catch(() => {
        if (!active) return;
        setAuthError('Unable to reach server authentication endpoint.');
      })
      .finally(() => {
        if (active) setAuthStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadEnquiries = useCallback(async (token: string) => {
    if (!token) return;
    setEnquiriesLoading(true);
    setEnquiriesError('');
    try {
      const res = await fetch('/api/admin/enquiries', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setAuthToken('');
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        setEnquiriesError('Unable to load enquiries from server.');
        return;
      }
      const data = (await res.json()) as { enquiries?: EnquiryRecord[] };
      setEnquiries(Array.isArray(data.enquiries) ? data.enquiries : []);
    } catch {
      setEnquiriesError('Network error while loading enquiries.');
    } finally {
      setEnquiriesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authToken) {
      loadEnquiries(authToken);
    }
  }, [authToken, loadEnquiries]);

  const flashSaved = (message: string) => {
    setSaveNotice(message);
    window.setTimeout(() => setSaveNotice(''), 3200);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (needsSetup) {
      if (passcodeInput.length < 8) {
        setAuthError('Choose a passcode with at least 8 characters.');
        return;
      }
      if (passcodeInput !== confirmPasscode) {
        setAuthError('Passcodes do not match.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        error?: string;
        needsSetup?: boolean;
      };

      if (!res.ok || !data.token) {
        if (data.needsSetup) setNeedsSetup(true);
        setAuthError(data.error || 'Authentication failed.');
        return;
      }

      setAuthToken(data.token);
      setNeedsSetup(false);
      setPasscodeInput('');
      setConfirmPasscode('');
    } catch {
      setAuthError('Network error while connecting to server.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    if (authToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${authToken}` },
        });
      } catch {
        // Ignore network errors on logout
      }
    }
    setAuthToken('');
    setEnquiries([]);
  };

  const handleUpdateEnquiryStatus = async (
    id: string,
    status: EnquiryRecord['status']
  ) => {
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.status === 401) {
        setAuthToken('');
        return;
      }
      if (res.ok) {
        setEnquiries((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status } : item))
        );
      }
    } catch {
      setEnquiriesError('Could not update enquiry status.');
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setAuthToken('');
        return;
      }
      if (res.ok) {
        setEnquiries((prev) => prev.filter((item) => item.id !== id));
      }
    } catch {
      setEnquiriesError('Could not delete enquiry.');
    }
  };

  const handleCommitDraft = () => {
    onSaveContent(draft);
    flashSaved('Changes saved to this browser and applied to the live website.');
  };

  const handleImageFileUpload = (
    file: File,
    onLoaded: (dataUrl: string) => void
  ) => {
    if (!file.type.startsWith('image/')) {
      flashSaved('Please select a PNG, JPEG, or WebP image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      flashSaved('Please choose an image smaller than 2 MB for browser storage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'esthman-site-content.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    flashSaved('Exported esthman-site-content.json');
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SiteContent;
        if (!parsed.hero || !parsed.company || !Array.isArray(parsed.services)) {
          flashSaved('Invalid content JSON format.');
          return;
        }
        setDraft(parsed);
        onSaveContent(parsed);
        flashSaved('Imported site content configuration successfully.');
      } catch {
        flashSaved('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((item) => {
      const matchesStatus =
        enquiryStatusFilter === 'all' || item.status === enquiryStatusFilter;
      const q = enquirySearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.service.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [enquiries, enquirySearch, enquiryStatusFilter]);

  // Auth Gate
  if (!authToken) {
    return (
      <div className="min-h-[calc(100vh-80px)] bg-[#F4F7FA] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-lg p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-[#0A192F] text-cyan-300">
              <KeyRound className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-[#0A192F]">
              {needsSetup ? 'Initialize Admin Access' : 'Admin Console Sign In'}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {authStatusLoading
                ? 'Checking administrator access configuration...'
                : needsSetup
                  ? 'No ADMIN_PASSCODE environment secret is set yet. Create a one-time passcode below to lock and access the Admin Console.'
                  : envConfigured
                    ? 'Enter your configured ADMIN_PASSCODE to manage content and review submitted enquiries.'
                    : 'Enter your administrator passcode to continue.'}
            </p>
          </div>

          {authError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-md bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{authError}</span>
            </div>
          ) : null}

          {!authStatusLoading ? (
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="adminPasscode"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  {needsSetup ? 'Create Passcode (min. 8 characters)' : 'Administrator Passcode'}
                </label>
                <input
                  id="adminPasscode"
                  type="password"
                  autoComplete={needsSetup ? 'new-password' : 'current-password'}
                  required
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2]"
                />
              </div>

              {needsSetup ? (
                <div>
                  <label
                    htmlFor="adminConfirmPasscode"
                    className="block text-sm font-medium text-slate-800 mb-1.5"
                  >
                    Confirm Passcode
                  </label>
                  <input
                    id="adminConfirmPasscode"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2]"
                  />
                </div>
              ) : null}

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#0B4EA2] hover:bg-[#093E82] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {authSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                <span>{needsSetup ? 'Claim & Enter Console' : 'Sign In'}</span>
              </button>
            </form>
          ) : null}

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1 hover:text-[#0B4EA2] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to website</span>
            </button>
            <span>Server-verified session</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#F4F7FA]">
      {/* Admin Top Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-[#0A192F] truncate">
              Admin Console
            </h1>
            <span className="hidden sm:inline text-xs text-slate-400">·</span>
            <span className="hidden sm:inline text-xs text-slate-500 truncate">
              Esthman Integrated Services
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {activeTab !== 'enquiries' && activeTab !== 'backup' ? (
              <button
                type="button"
                onClick={handleCommitDraft}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0B4EA2] hover:bg-[#093E82] text-white text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-medium text-slate-700 whitespace-nowrap cursor-pointer"
            >
              <span>View Site</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-medium text-slate-700 whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {saveNotice ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="flex items-center gap-2 px-4 py-3 rounded-md bg-[#0A192F] text-white text-sm">
            <CheckCircle2 className="w-4 h-4 text-cyan-300 shrink-0" />
            <span>{saveNotice}</span>
          </div>
        </div>
      ) : null}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-lg p-2">
            <nav aria-label="Admin sections" className="flex lg:flex-col overflow-x-auto lg:overflow-visible gap-1">
              {ADMIN_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0B4EA2] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                    {tab.id === 'enquiries' && enquiries.length > 0 ? (
                      <span
                        className={`ml-auto text-xs font-mono tabular-nums ${
                          active ? 'text-cyan-200' : 'text-slate-500'
                        }`}
                      >
                        {enquiries.length}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Content Area */}
          <main className="lg:col-span-9 space-y-6">
            {/* Local storage transparency note */}
            {activeTab !== 'enquiries' ? (
              <div className="bg-white border border-slate-200 rounded-lg px-5 py-3.5 text-xs sm:text-sm text-slate-600">
                <strong className="font-semibold text-[#0A192F]">No-Database Mode:</strong>{' '}
                Content updates save directly in this browser so you can preview and export a JSON
                snapshot anytime under <span className="font-medium">Export &amp; Reset</span>.
              </div>
            ) : null}

            {/* TAB 1: Enquiries */}
            {activeTab === 'enquiries' ? (
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-[#0A192F]">
                      Submitted Enquiries
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500">
                      Live submissions received by the server enquiry endpoint during this session.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={enquirySearch}
                        onChange={(e) => setEnquirySearch(e.target.value)}
                        placeholder="Search enquiries..."
                        className="pl-9 pr-3 py-2 rounded-md border border-slate-300 text-xs sm:text-sm w-48 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30"
                      />
                    </div>
                    <select
                      value={enquiryStatusFilter}
                      onChange={(e) =>
                        setEnquiryStatusFilter(
                          e.target.value as 'all' | 'new' | 'reviewed' | 'responded'
                        )
                      }
                      aria-label="Filter by status"
                      className="px-3 py-2 rounded-md border border-slate-300 text-xs sm:text-sm bg-white"
                    >
                      <option value="all">All Status</option>
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="responded">Responded</option>
                    </select>
                  </div>
                </div>

                {enquiriesError ? (
                  <div className="p-6 text-sm text-red-700 bg-red-50">{enquiriesError}</div>
                ) : null}

                {enquiriesLoading ? (
                  <div className="p-12 flex items-center justify-center text-sm text-slate-500 gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Loading enquiries...</span>
                  </div>
                ) : filteredEnquiries.length === 0 ? (
                  <div className="p-12 text-center space-y-2">
                    <p className="text-sm font-medium text-slate-700">
                      No matching enquiries yet.
                    </p>
                    <p className="text-xs text-slate-500">
                      Submissions made through the Contact Us page will appear here immediately.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {filteredEnquiries.map((item) => (
                      <div key={item.id} className="p-6 space-y-3 hover:bg-slate-50/70">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span className="font-mono text-[#0B4EA2] tabular-nums">
                                {item.id}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{item.service}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {new Date(item.createdAt).toLocaleString()}
                              </span>
                            </div>
                            <h3 className="text-base font-semibold text-[#0A192F]">
                              {item.subject}
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-600">
                              {item.fullName} · {item.email}
                              {item.phone ? ` · ${item.phone}` : ''}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <select
                              aria-label={`Status for ${item.id}`}
                              value={item.status}
                              onChange={(e) =>
                                handleUpdateEnquiryStatus(
                                  item.id,
                                  e.target.value as EnquiryRecord['status']
                                )
                              }
                              className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs font-medium bg-white"
                            >
                              <option value="new">New</option>
                              <option value="reviewed">Reviewed</option>
                              <option value="responded">Responded</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => handleDeleteEnquiry(item.id)}
                              aria-label={`Delete enquiry ${item.id}`}
                              className="p-2 rounded-md border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                          {item.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {/* TAB 2: Homepage */}
            {activeTab === 'homepage' ? (
              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
                <h2 className="text-lg font-bold text-[#0A192F]">Homepage Content</h2>
                <div className="grid grid-cols-1 gap-5">
                  <TextField
                    label="Hero Company Label"
                    value={draft.hero.companyLabel}
                    onChange={(val) =>
                      setDraft((d) => ({ ...d, hero: { ...d.hero, companyLabel: val } }))
                    }
                  />
                  <TextAreaField
                    label="Hero Main Headline"
                    rows={2}
                    value={draft.hero.headline}
                    onChange={(val) =>
                      setDraft((d) => ({ ...d, hero: { ...d.hero, headline: val } }))
                    }
                  />
                  <TextAreaField
                    label="Hero Supporting Text"
                    rows={3}
                    value={draft.hero.supportingText}
                    onChange={(val) =>
                      setDraft((d) => ({ ...d, hero: { ...d.hero, supportingText: val } }))
                    }
                  />
                  <TextField
                    label="Corporate Tagline"
                    value={draft.hero.tagline}
                    onChange={(val) =>
                      setDraft((d) => ({
                        ...d,
                        hero: { ...d.hero, tagline: val },
                        company: { ...d.company, tagline: val },
                      }))
                    }
                  />
                  <ImageField
                    label="Hero Banner Photograph"
                    value={draft.hero.imageUrl}
                    onChange={(val) =>
                      setDraft((d) => ({ ...d, hero: { ...d.hero, imageUrl: val } }))
                    }
                    onUpload={(file) =>
                      handleImageFileUpload(file, (dataUrl) =>
                        setDraft((d) => ({ ...d, hero: { ...d.hero, imageUrl: dataUrl } }))
                      )
                    }
                  />
                  <div className="pt-4 border-t border-slate-200 space-y-4">
                    <h3 className="text-sm font-semibold text-[#0A192F]">
                      Contact Call-to-Action Banner
                    </h3>
                    <TextField
                      label="CTA Heading"
                      value={draft.ctaBanner.heading}
                      onChange={(val) =>
                        setDraft((d) => ({
                          ...d,
                          ctaBanner: { ...d.ctaBanner, heading: val },
                        }))
                      }
                    />
                    <TextAreaField
                      label="CTA Supporting Text"
                      rows={2}
                      value={draft.ctaBanner.subheading}
                      onChange={(val) =>
                        setDraft((d) => ({
                          ...d,
                          ctaBanner: { ...d.ctaBanner, subheading: val },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            ) : null}

            {/* TAB 3: Company Info */}
            {activeTab === 'company' ? (
              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
                <h2 className="text-lg font-bold text-[#0A192F]">Company Profile &amp; About Us</h2>
                <TextField
                  label="Company Name"
                  value={draft.company.name}
                  onChange={(val) =>
                    setDraft((d) => ({ ...d, company: { ...d.company, name: val } }))
                  }
                />
                <TextAreaField
                  label="Positioning Quote"
                  rows={2}
                  value={draft.company.positioningQuote}
                  onChange={(val) =>
                    setDraft((d) => ({
                      ...d,
                      company: { ...d.company, positioningQuote: val },
                    }))
                  }
                />
                <TextAreaField
                  label="Who We Are"
                  rows={4}
                  value={draft.company.whoWeAre}
                  onChange={(val) =>
                    setDraft((d) => ({ ...d, company: { ...d.company, whoWeAre: val } }))
                  }
                />
                <TextAreaField
                  label="Our Mission"
                  rows={3}
                  value={draft.company.mission}
                  onChange={(val) =>
                    setDraft((d) => ({ ...d, company: { ...d.company, mission: val } }))
                  }
                />
                <TextAreaField
                  label="Our Vision"
                  rows={3}
                  value={draft.company.vision}
                  onChange={(val) =>
                    setDraft((d) => ({ ...d, company: { ...d.company, vision: val } }))
                  }
                />
                <TextAreaField
                  label="Our Approach"
                  rows={3}
                  value={draft.company.approach}
                  onChange={(val) =>
                    setDraft((d) => ({ ...d, company: { ...d.company, approach: val } }))
                  }
                />
                <TextAreaField
                  label="Commitment to Quality"
                  rows={3}
                  value={draft.company.qualityCommitment}
                  onChange={(val) =>
                    setDraft((d) => ({
                      ...d,
                      company: { ...d.company, qualityCommitment: val },
                    }))
                  }
                />
                <TextAreaField
                  label="Professional Standards"
                  rows={3}
                  value={draft.company.professionalStandards}
                  onChange={(val) =>
                    setDraft((d) => ({
                      ...d,
                      company: { ...d.company, professionalStandards: val },
                    }))
                  }
                />
                <ImageField
                  label="About Us Photograph"
                  value={draft.company.aboutImageUrl}
                  onChange={(val) =>
                    setDraft((d) => ({
                      ...d,
                      company: { ...d.company, aboutImageUrl: val },
                    }))
                  }
                  onUpload={(file) =>
                    handleImageFileUpload(file, (dataUrl) =>
                      setDraft((d) => ({
                        ...d,
                        company: { ...d.company, aboutImageUrl: dataUrl },
                      }))
                    )
                  }
                />
              </div>
            ) : null}

            {/* TAB 4: Services */}
            {activeTab === 'services' ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#0A192F]">Manage Services</h2>
                  <button
                    type="button"
                    onClick={() => {
                      const nextIndex = String(draft.services.length + 1).padStart(2, '0');
                      const newService: ServiceItem = {
                        id: `service-${Date.now()}`,
                        index: nextIndex,
                        title: 'New Service Offering',
                        shortDescription: 'Concise summary of this service.',
                        detailedDescription: 'Detailed engineering scope and delivery approach.',
                        imageUrl: DEFAULT_SITE_CONTENT.services[0].imageUrl,
                        scope: ['Define service scope item'],
                        benefits: ['Define client benefit'],
                      };
                      setDraft((d) => ({ ...d, services: [...d.services, newService] }));
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-medium text-[#0A192F] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Service</span>
                  </button>
                </div>

                {draft.services.map((service, idx) => (
                  <div
                    key={service.id}
                    className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100">
                      <span className="text-xs font-mono text-[#0284C7]">
                        Service {service.index}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            services: d.services.filter((s) => s.id !== service.id),
                          }))
                        }
                        className="text-xs text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                    <TextField
                      label="Title"
                      value={service.title}
                      onChange={(val) =>
                        setDraft((d) => {
                          const updated = [...d.services];
                          updated[idx] = { ...service, title: val };
                          return { ...d, services: updated };
                        })
                      }
                    />
                    <TextAreaField
                      label="Short Description (Homepage)"
                      rows={2}
                      value={service.shortDescription}
                      onChange={(val) =>
                        setDraft((d) => {
                          const updated = [...d.services];
                          updated[idx] = { ...service, shortDescription: val };
                          return { ...d, services: updated };
                        })
                      }
                    />
                    <TextAreaField
                      label="Detailed Description (Services Page)"
                      rows={3}
                      value={service.detailedDescription}
                      onChange={(val) =>
                        setDraft((d) => {
                          const updated = [...d.services];
                          updated[idx] = { ...service, detailedDescription: val };
                          return { ...d, services: updated };
                        })
                      }
                    />
                    <TextAreaField
                      label="Scope of Service (one item per line)"
                      rows={4}
                      value={service.scope.join('\n')}
                      onChange={(val) =>
                        setDraft((d) => {
                          const updated = [...d.services];
                          updated[idx] = {
                            ...service,
                            scope: val.split('\n').filter((line) => line.trim().length > 0),
                          };
                          return { ...d, services: updated };
                        })
                      }
                    />
                    <TextAreaField
                      label="Benefits to Clients (one item per line)"
                      rows={3}
                      value={service.benefits.join('\n')}
                      onChange={(val) =>
                        setDraft((d) => {
                          const updated = [...d.services];
                          updated[idx] = {
                            ...service,
                            benefits: val.split('\n').filter((line) => line.trim().length > 0),
                          };
                          return { ...d, services: updated };
                        })
                      }
                    />
                    <ImageField
                      label="Service Photograph"
                      value={service.imageUrl}
                      onChange={(val) =>
                        setDraft((d) => {
                          const updated = [...d.services];
                          updated[idx] = { ...service, imageUrl: val };
                          return { ...d, services: updated };
                        })
                      }
                      onUpload={(file) =>
                        handleImageFileUpload(file, (dataUrl) =>
                          setDraft((d) => {
                            const updated = [...d.services];
                            updated[idx] = { ...service, imageUrl: dataUrl };
                            return { ...d, services: updated };
                          })
                        )
                      }
                    />
                  </div>
                ))}
              </div>
            ) : null}

            {/* TAB 5: Projects */}
            {activeTab === 'projects' ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#0A192F]">Manage Projects Portfolio</h2>
                  <button
                    type="button"
                    onClick={() => {
                      const newProject: ProjectItem = {
                        id: `project-${Date.now()}`,
                        title: 'New Project Record',
                        category: 'Building Construction',
                        location: 'City, State',
                        description: 'Brief verified project summary.',
                        details: 'Detailed project scope and engineering highlights.',
                        imageUrl: DEFAULT_SITE_CONTENT.projects[0].imageUrl,
                        galleryImages: [DEFAULT_SITE_CONTENT.projects[0].imageUrl],
                        statusLabel: 'Completed',
                        isIllustrative: false,
                      };
                      setDraft((d) => ({ ...d, projects: [newProject, ...d.projects] }));
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-medium text-[#0A192F] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Project</span>
                  </button>
                </div>

                {draft.projects.map((project, idx) => (
                  <div
                    key={project.id}
                    className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100">
                      <span className="text-sm font-semibold text-[#0A192F]">
                        {project.title}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            projects: d.projects.filter((p) => p.id !== project.id),
                          }))
                        }
                        className="text-xs text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <TextField
                        label="Project Title"
                        value={project.title}
                        onChange={(val) =>
                          setDraft((d) => {
                            const updated = [...d.projects];
                            updated[idx] = { ...project, title: val };
                            return { ...d, projects: updated };
                          })
                        }
                      />
                      <TextField
                        label="Category"
                        value={project.category}
                        onChange={(val) =>
                          setDraft((d) => {
                            const updated = [...d.projects];
                            updated[idx] = { ...project, category: val };
                            return { ...d, projects: updated };
                          })
                        }
                      />
                      <TextField
                        label="Location"
                        value={project.location}
                        onChange={(val) =>
                          setDraft((d) => {
                            const updated = [...d.projects];
                            updated[idx] = { ...project, location: val };
                            return { ...d, projects: updated };
                          })
                        }
                      />
                      <TextField
                        label="Status Label"
                        value={project.statusLabel}
                        onChange={(val) =>
                          setDraft((d) => {
                            const updated = [...d.projects];
                            updated[idx] = { ...project, statusLabel: val };
                            return { ...d, projects: updated };
                          })
                        }
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={project.isIllustrative}
                        onChange={(e) =>
                          setDraft((d) => {
                            const updated = [...d.projects];
                            updated[idx] = {
                              ...project,
                              isIllustrative: e.target.checked,
                            };
                            return { ...d, projects: updated };
                          })
                        }
                        className="rounded border-slate-300 text-[#0B4EA2]"
                      />
                      <span>Mark as illustrative placeholder (uncheck once verified photo is uploaded)</span>
                    </label>
                    <TextAreaField
                      label="Short Summary"
                      rows={2}
                      value={project.description}
                      onChange={(val) =>
                        setDraft((d) => {
                          const updated = [...d.projects];
                          updated[idx] = { ...project, description: val };
                          return { ...d, projects: updated };
                        })
                      }
                    />
                    <TextAreaField
                      label="Full Details"
                      rows={3}
                      value={project.details}
                      onChange={(val) =>
                        setDraft((d) => {
                          const updated = [...d.projects];
                          updated[idx] = { ...project, details: val };
                          return { ...d, projects: updated };
                        })
                      }
                    />
                    <ImageField
                      label="Featured Photograph"
                      value={project.imageUrl}
                      onChange={(val) =>
                        setDraft((d) => {
                          const updated = [...d.projects];
                          updated[idx] = {
                            ...project,
                            imageUrl: val,
                            galleryImages: [val],
                          };
                          return { ...d, projects: updated };
                        })
                      }
                      onUpload={(file) =>
                        handleImageFileUpload(file, (dataUrl) =>
                          setDraft((d) => {
                            const updated = [...d.projects];
                            updated[idx] = {
                              ...project,
                              imageUrl: dataUrl,
                              galleryImages: [dataUrl],
                              isIllustrative: false,
                            };
                            return { ...d, projects: updated };
                          })
                        )
                      }
                    />
                  </div>
                ))}
              </div>
            ) : null}

            {/* TAB 6: Policies */}
            {activeTab === 'policies' ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#0A192F]">Manage Policy Documents</h2>
                  <button
                    type="button"
                    onClick={() => {
                      const newPolicy: PolicyItem = {
                        id: `policy-${Date.now()}`,
                        title: 'New Corporate Policy',
                        summary: 'Short summary of this policy document.',
                        lastUpdated: new Date().toISOString().split('T')[0],
                        isDraftPlaceholder: false,
                        sections: [
                          { heading: '1. Policy Statement', body: 'Insert official text here.' },
                        ],
                      };
                      setDraft((d) => ({ ...d, policies: [...d.policies, newPolicy] }));
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-medium text-[#0A192F] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Policy</span>
                  </button>
                </div>

                {draft.policies.map((policy, idx) => (
                  <div
                    key={policy.id}
                    className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100">
                      <span className="text-sm font-semibold text-[#0A192F]">
                        {policy.title}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            policies: d.policies.filter((p) => p.id !== policy.id),
                          }))
                        }
                        className="text-xs text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <TextField
                        label="Policy Title"
                        value={policy.title}
                        onChange={(val) =>
                          setDraft((d) => {
                            const updated = [...d.policies];
                            updated[idx] = { ...policy, title: val };
                            return { ...d, policies: updated };
                          })
                        }
                      />
                      <TextField
                        label="Last Updated / Status"
                        value={policy.lastUpdated}
                        onChange={(val) =>
                          setDraft((d) => {
                            const updated = [...d.policies];
                            updated[idx] = { ...policy, lastUpdated: val };
                            return { ...d, policies: updated };
                          })
                        }
                      />
                    </div>
                    <TextAreaField
                      label="Summary"
                      rows={2}
                      value={policy.summary}
                      onChange={(val) =>
                        setDraft((d) => {
                          const updated = [...d.policies];
                          updated[idx] = { ...policy, summary: val };
                          return { ...d, policies: updated };
                        })
                      }
                    />
                    <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={policy.isDraftPlaceholder}
                        onChange={(e) =>
                          setDraft((d) => {
                            const updated = [...d.policies];
                            updated[idx] = {
                              ...policy,
                              isDraftPlaceholder: e.target.checked,
                            };
                            return { ...d, policies: updated };
                          })
                        }
                        className="rounded border-slate-300 text-[#0B4EA2]"
                      />
                      <span>Display draft framework notice</span>
                    </label>
                    <div className="space-y-3 pt-2 border-t border-slate-100">
                      {policy.sections.map((section, sIdx) => (
                        <div key={sIdx} className="space-y-2 p-3.5 rounded-md bg-slate-50">
                          <TextField
                            label={`Section ${sIdx + 1} Heading`}
                            value={section.heading}
                            onChange={(val) =>
                              setDraft((d) => {
                                const updated = [...d.policies];
                                const nextSections = [...policy.sections];
                                nextSections[sIdx] = { ...section, heading: val };
                                updated[idx] = { ...policy, sections: nextSections };
                                return { ...d, policies: updated };
                              })
                            }
                          />
                          <TextAreaField
                            label="Section Text"
                            rows={3}
                            value={section.body}
                            onChange={(val) =>
                              setDraft((d) => {
                                const updated = [...d.policies];
                                const nextSections = [...policy.sections];
                                nextSections[sIdx] = { ...section, body: val };
                                updated[idx] = { ...policy, sections: nextSections };
                                return { ...d, policies: updated };
                              })
                            }
                          />
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((d) => {
                            const updated = [...d.policies];
                            updated[idx] = {
                              ...policy,
                              sections: [
                                ...policy.sections,
                                {
                                  heading: `${policy.sections.length + 1}. New Section`,
                                  body: 'Enter policy wording here.',
                                },
                              ],
                            };
                            return { ...d, policies: updated };
                          })
                        }
                        className="text-xs font-medium text-[#0B4EA2] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Section</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            {/* TAB 7: Contact & Social */}
            {activeTab === 'contact' ? (
              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
                <h2 className="text-lg font-bold text-[#0A192F]">Contact Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <TextField
                      label="Official Telephone Number"
                      value={draft.contact.phoneDisplay}
                      onChange={(val) =>
                        setDraft((d) => ({
                          ...d,
                          contact: { ...d.contact, phoneDisplay: val },
                        }))
                      }
                    />
                    <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.contact.phoneVerified}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            contact: { ...d.contact, phoneVerified: e.target.checked },
                          }))
                        }
                      />
                      <span>Enable clickable tel: link (verified)</span>
                    </label>
                  </div>

                  <div className="space-y-2">
                    <TextField
                      label="Official Email Address"
                      value={draft.contact.email}
                      onChange={(val) =>
                        setDraft((d) => ({
                          ...d,
                          contact: { ...d.contact, email: val },
                        }))
                      }
                    />
                    <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.contact.emailVerified}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            contact: { ...d.contact, emailVerified: e.target.checked },
                          }))
                        }
                      />
                      <span>Enable clickable mailto: link (verified)</span>
                    </label>
                  </div>
                </div>

                <TextField
                  label="WhatsApp Number (international digits, e.g. 2348012345678)"
                  value={draft.contact.whatsappNumber}
                  onChange={(val) =>
                    setDraft((d) => ({
                      ...d,
                      contact: { ...d.contact, whatsappNumber: val },
                    }))
                  }
                />
                <TextAreaField
                  label="WhatsApp Prefilled Message"
                  rows={2}
                  value={draft.contact.whatsappMessage}
                  onChange={(val) =>
                    setDraft((d) => ({
                      ...d,
                      contact: { ...d.contact, whatsappMessage: val },
                    }))
                  }
                />
                <TextField
                  label="Office Address"
                  value={draft.contact.officeAddress}
                  onChange={(val) =>
                    setDraft((d) => ({
                      ...d,
                      contact: { ...d.contact, officeAddress: val },
                    }))
                  }
                />
                <TextField
                  label="Business Operating Hours"
                  value={draft.contact.businessHours}
                  onChange={(val) =>
                    setDraft((d) => ({
                      ...d,
                      contact: { ...d.contact, businessHours: val },
                    }))
                  }
                />

                <div className="pt-5 border-t border-slate-200 space-y-4">
                  <div className="flex items-center gap-2">
                    <Share2 className="w-4 h-4 text-[#0B4EA2]" />
                    <h3 className="text-sm font-semibold text-[#0A192F]">
                      Verified Social Media Links
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TextField
                      label="LinkedIn URL"
                      value={draft.socials.linkedin}
                      placeholder="https://linkedin.com/company/..."
                      onChange={(val) =>
                        setDraft((d) => ({ ...d, socials: { ...d.socials, linkedin: val } }))
                      }
                    />
                    <TextField
                      label="Instagram URL"
                      value={draft.socials.instagram}
                      placeholder="https://instagram.com/..."
                      onChange={(val) =>
                        setDraft((d) => ({ ...d, socials: { ...d.socials, instagram: val } }))
                      }
                    />
                    <TextField
                      label="Facebook URL"
                      value={draft.socials.facebook}
                      placeholder="https://facebook.com/..."
                      onChange={(val) =>
                        setDraft((d) => ({ ...d, socials: { ...d.socials, facebook: val } }))
                      }
                    />
                    <TextField
                      label="X (Twitter) URL"
                      value={draft.socials.xTwitter}
                      placeholder="https://x.com/..."
                      onChange={(val) =>
                        setDraft((d) => ({ ...d, socials: { ...d.socials, xTwitter: val } }))
                      }
                    />
                  </div>
                </div>
              </div>
            ) : null}

            {/* TAB 8: SEO */}
            {activeTab === 'seo' ? (
              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
                <h2 className="text-lg font-bold text-[#0A192F]">SEO Metadata</h2>
                <TextField
                  label="Default Homepage Title"
                  value={draft.seo.defaultTitle}
                  onChange={(val) =>
                    setDraft((d) => ({ ...d, seo: { ...d.seo, defaultTitle: val } }))
                  }
                />
                <TextAreaField
                  label="Default Meta Description"
                  rows={3}
                  value={draft.seo.defaultDescription}
                  onChange={(val) =>
                    setDraft((d) => ({
                      ...d,
                      seo: { ...d.seo, defaultDescription: val },
                    }))
                  }
                />
                <TextField
                  label="Canonical Domain"
                  value={draft.seo.canonicalDomain}
                  onChange={(val) =>
                    setDraft((d) => ({ ...d, seo: { ...d.seo, canonicalDomain: val } }))
                  }
                />
              </div>
            ) : null}

            {/* TAB 9: Export / Import / Reset */}
            {activeTab === 'backup' ? (
              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
                <h2 className="text-lg font-bold text-[#0A192F]">
                  Export, Import &amp; Reset Content
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                  Because this website operates cleanly without a database, you can export your
                  edited content as a JSON file to back it up or share it with another editor,
                  import a saved JSON snapshot, or restore the original verified baseline.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#0B4EA2] hover:bg-[#093E82] text-white text-sm font-medium cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export JSON</span>
                  </button>

                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-[#0A192F] cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Import JSON</span>
                    <input
                      type="file"
                      accept="application/json"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImportJson(file);
                        e.target.value = '';
                      }}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      onResetContent();
                      setDraft(structuredClone(DEFAULT_SITE_CONTENT));
                      flashSaved('Website content restored to default baseline.');
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-red-200 bg-red-50 hover:bg-red-100 text-sm font-medium text-red-700 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset to Defaults</span>
                  </button>
                </div>
              </div>
            ) : null}
          </main>
        </div>
      </div>
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-slate-700">{label}</label>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2]"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-slate-700">{label}</label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30 focus:border-[#0B4EA2] resize-y"
      />
    </div>
  );
}

function ImageField({
  label,
  value,
  onChange,
  onUpload,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  onUpload: (file: File) => void;
}) {
  const preview = safeImageSrc(value);
  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-700">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="w-28 h-20 rounded-md overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
          {preview ? (
            <img
              src={preview}
              alt={label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : null}
        </div>
        <div className="flex-1 w-full space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://... or /src/assets/images/..."
            className="w-full px-3 py-2 rounded-md border border-slate-300 text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/30"
          />
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Image (max 2 MB)</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUpload(file);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
