import { useState, useEffect, useCallback } from 'react';
import { bookmarkService } from '../services/contactService';
import Avatar from '../components/Avatar';
import { PageLoader } from '../components/Spinner';
import { Bookmark, Search, X, Phone, Mail, Building2, BookmarkX, Globe, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDate } from '../utils/helpers';

const BookmarksPage = () => {
  const [tab, setTab] = useState('saved');

  // Saved bookmarks
  const [bookmarks, setBookmarks] = useState([]);
  const [bookmarkSearch, setBookmarkSearch] = useState('');
  const [bookmarksLoading, setBookmarksLoading] = useState(true);

  // Browse contacts
  const [browseContacts, setBrowseContacts] = useState([]);
  const [browseSearch, setBrowseSearch] = useState('');
  const [browsePage, setBrowsePage] = useState(1);
  const [browsePagination, setBrowsePagination] = useState({ total: 0, pages: 1 });
  const [browseLoading, setBrowseLoading] = useState(false);

  const fetchBookmarks = useCallback(async () => {
    setBookmarksLoading(true);
    try {
      const res = await bookmarkService.getAll({ search: bookmarkSearch });
      setBookmarks(res.data.data);
    } catch { toast.error('Failed to load bookmarks'); }
    finally { setBookmarksLoading(false); }
  }, [bookmarkSearch]);

  const fetchBrowse = useCallback(async (page = 1) => {
    setBrowseLoading(true);
    try {
      const res = await bookmarkService.browse({ search: browseSearch, page, limit: 12 });
      setBrowseContacts(res.data.data.contacts);
      setBrowsePagination(res.data.data.pagination);
    } catch { toast.error('Failed to load contacts'); }
    finally { setBrowseLoading(false); }
  }, [browseSearch]);

  useEffect(() => {
    if (tab === 'saved') {
      const t = setTimeout(fetchBookmarks, 300);
      return () => clearTimeout(t);
    }
  }, [tab, fetchBookmarks]);

  useEffect(() => {
    if (tab === 'browse') {
      setBrowsePage(1);
      const t = setTimeout(() => fetchBrowse(1), 300);
      return () => clearTimeout(t);
    }
  }, [tab, fetchBrowse]);

  const handleRemoveBookmark = async (contactId) => {
    try {
      await bookmarkService.remove(contactId);
      toast.success('Bookmark removed');
      fetchBookmarks();
    } catch { toast.error('Failed to remove bookmark'); }
  };

  const handleToggleBookmark = async (contact) => {
    try {
      if (contact.isBookmarked) {
        await bookmarkService.remove(contact.id);
        toast.success('Bookmark removed');
      } else {
        await bookmarkService.add(contact.id);
        toast.success('Contact bookmarked!');
      }
      setBrowseContacts((prev) => prev.map((c) => c.id === contact.id ? { ...c, isBookmarked: !c.isBookmarked } : c));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update bookmark');
    }
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <Bookmark className="w-6 h-6 text-violet-600" /> Bookmarks
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Save and browse other users' contacts</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-2xl w-fit">
        {[
          { id: 'saved', label: 'Saved Bookmarks', icon: Bookmark },
          { id: 'browse', label: 'Browse Contacts', icon: Globe },
        ].map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
              tab === id
                ? 'bg-white dark:bg-gray-900 text-violet-700 dark:text-violet-400 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}>
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {/* Saved Bookmarks Tab */}
      {tab === 'saved' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={bookmarkSearch} onChange={(e) => setBookmarkSearch(e.target.value)}
              placeholder="Search bookmarks..." className="input-field pl-10 pr-10" />
            {bookmarkSearch && <button onClick={() => setBookmarkSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>}
          </div>

          {bookmarksLoading ? <PageLoader /> : bookmarks.length === 0 ? (
            <div className="card p-16 text-center">
              <div className="w-20 h-20 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center mx-auto mb-4">
                <Bookmark className="w-10 h-10 text-violet-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">No bookmarks yet</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Browse contacts and bookmark them to save here</p>
              <button onClick={() => setTab('browse')} className="btn-primary mt-4 text-sm inline-flex items-center gap-2">
                <Globe className="w-4 h-4" /> Browse Contacts
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {bookmarks.map(({ id, contact, createdAt }) => (
                <div key={id} className="card-hover p-5 group">
                  <div className="flex items-start justify-between mb-3">
                    <Avatar src={contact.image} name={contact.fullName} size="lg" />
                    <button onClick={() => handleRemoveBookmark(contact.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors opacity-0 group-hover:opacity-100"
                      title="Remove bookmark">
                      <BookmarkX className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="font-bold text-gray-900 dark:text-gray-100 truncate">{contact.fullName}</h3>
                  <p className="text-xs text-violet-500 dark:text-violet-400 mb-2">by {contact.user?.username}</p>
                  <div className="space-y-1">
                    {contact.email && <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 truncate"><Mail className="w-3.5 h-3.5 flex-shrink-0 text-violet-500" />{contact.email}</div>}
                    {contact.phone && <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400"><Phone className="w-3.5 h-3.5 flex-shrink-0 text-emerald-500" />{contact.phone}</div>}
                    {contact.company && <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 truncate"><Building2 className="w-3.5 h-3.5 flex-shrink-0 text-indigo-500" />{contact.company}</div>}
                  </div>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-3">Saved {formatDate(createdAt)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Browse Tab */}
      {tab === 'browse' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={browseSearch} onChange={(e) => setBrowseSearch(e.target.value)}
              placeholder="Search all contacts..." className="input-field pl-10 pr-10" />
            {browseSearch && <button onClick={() => setBrowseSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>}
          </div>

          {browseLoading ? <PageLoader /> : browseContacts.length === 0 ? (
            <div className="card p-16 text-center">
              <Globe className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No contacts from other users found</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {browseContacts.map((contact) => (
                  <div key={contact.id} className="card-hover p-5 group">
                    <div className="flex items-start justify-between mb-3">
                      <Avatar src={contact.image} name={contact.fullName} size="lg" />
                      <button
                        onClick={() => handleToggleBookmark(contact)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          contact.isBookmarked
                            ? 'text-violet-600 bg-violet-50 dark:bg-violet-900/20'
                            : 'text-gray-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20 opacity-0 group-hover:opacity-100'
                        }`}
                        title={contact.isBookmarked ? 'Remove bookmark' : 'Bookmark this contact'}
                      >
                        <Bookmark className={`w-4 h-4 ${contact.isBookmarked ? 'fill-violet-600' : ''}`} />
                      </button>
                    </div>
                    <h3 className="font-bold text-gray-900 dark:text-gray-100 truncate">{contact.fullName}</h3>
                    <p className="text-xs text-violet-500 dark:text-violet-400 mb-2">by {contact.user?.username}</p>
                    <div className="space-y-1">
                      {contact.email && <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 truncate"><Mail className="w-3.5 h-3.5 flex-shrink-0 text-violet-500" />{contact.email}</div>}
                      {contact.phone && <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400"><Phone className="w-3.5 h-3.5 flex-shrink-0 text-emerald-500" />{contact.phone}</div>}
                      {contact.company && <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 truncate"><Building2 className="w-3.5 h-3.5 flex-shrink-0 text-indigo-500" />{contact.company}</div>}
                    </div>
                  </div>
                ))}
              </div>
              {browsePagination.pages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-2">
                  <button onClick={() => { setBrowsePage(p => p - 1); fetchBrowse(browsePage - 1); }} disabled={browsePage === 1}
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 transition-colors"><ChevronLeft className="w-4 h-4" /></button>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Page {browsePage} of {browsePagination.pages}</span>
                  <button onClick={() => { setBrowsePage(p => p + 1); fetchBrowse(browsePage + 1); }} disabled={browsePage === browsePagination.pages}
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 transition-colors"><ChevronRight className="w-4 h-4" /></button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default BookmarksPage;
