import { useState, useEffect, useCallback } from 'react';
import { messageService, contactService } from '../services/contactService';
import Avatar from '../components/Avatar';
import { PageLoader } from '../components/Spinner';
import ConfirmModal from '../components/ConfirmModal';
import {
  MessageSquare, Send, Inbox, PenSquare, Trash2, X,
  CheckCheck, Clock, Search, ChevronDown, ChevronUp, Mail
} from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDate } from '../utils/helpers';

const MessagesPage = () => {
  const [tab, setTab] = useState('inbox');
  const [inbox, setInbox] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showCompose, setShowCompose] = useState(false);
  const [search, setSearch] = useState('');

  // Compose state
  const [contacts, setContacts] = useState([]);
  const [contactSearch, setContactSearch] = useState('');
  const [selectedContact, setSelectedContact] = useState(null);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [showContactDrop, setShowContactDrop] = useState(false);

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const [inboxRes, sentRes] = await Promise.all([
        messageService.getInbox(),
        messageService.getSent(),
      ]);
      setInbox(inboxRes.data.data);
      setSent(sentRes.data.data);
    } catch { toast.error('Failed to load messages'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchMessages(); }, [fetchMessages]);

  // Load contacts for compose
  useEffect(() => {
    if (showCompose) {
      contactService.getAll({ limit: 100, search: contactSearch })
        .then(res => setContacts(res.data.data.contacts))
        .catch(() => {});
    }
  }, [showCompose, contactSearch]);

  const handleExpand = async (msg) => {
    if (expanded?.id === msg.id) { setExpanded(null); return; }
    setExpanded(msg);
    if (!msg.isRead && tab === 'inbox') {
      await messageService.markRead(msg.id).catch(() => {});
      setInbox(prev => prev.map(m => m.id === msg.id ? { ...m, isRead: true } : m));
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await messageService.delete(deleteId);
      toast.success('Message deleted');
      setDeleteId(null);
      setSent(prev => prev.filter(m => m.id !== deleteId));
      if (expanded?.id === deleteId) setExpanded(null);
    } catch { toast.error('Failed to delete'); }
    finally { setDeleteLoading(false); }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!selectedContact) return toast.error('Please select a contact');
    if (!subject.trim()) return toast.error('Subject is required');
    if (!body.trim()) return toast.error('Message body is required');
    setSending(true);
    try {
      await messageService.send({ contactId: selectedContact.id, subject, body });
      toast.success('Message sent!');
      setShowCompose(false);
      setSelectedContact(null);
      setSubject('');
      setBody('');
      fetchMessages();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to send'); }
    finally { setSending(false); }
  };

  const currentList = (tab === 'inbox' ? inbox : sent).filter(m => {
    const s = search.toLowerCase();
    if (!s) return true;
    const name = tab === 'inbox' ? m.sender?.username : m.contact?.fullName;
    return name?.toLowerCase().includes(s) || m.subject?.toLowerCase().includes(s);
  });

  const unreadCount = inbox.filter(m => !m.isRead).length;

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-violet-600" /> Messages
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Send messages to your contacts</p>
        </div>
        <button onClick={() => setShowCompose(true)} className="btn-primary flex items-center gap-2">
          <PenSquare className="w-4 h-4" /> Compose
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-2xl w-fit">
        <button onClick={() => setTab('inbox')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${tab === 'inbox' ? 'bg-white dark:bg-gray-900 text-violet-700 dark:text-violet-400 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'}`}>
          <Inbox className="w-4 h-4" /> Inbox
          {unreadCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-violet-600 text-white text-xs flex items-center justify-center font-bold">{unreadCount}</span>
          )}
        </button>
        <button onClick={() => setTab('sent')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${tab === 'sent' ? 'bg-white dark:bg-gray-900 text-violet-700 dark:text-violet-400 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'}`}>
          <Send className="w-4 h-4" /> Sent
          <span className="text-xs text-gray-400">({sent.length})</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder={tab === 'inbox' ? 'Search by sender or subject...' : 'Search by contact or subject...'}
          className="input-field pl-10 pr-10" />
        {search && <button onClick={() => setSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>}
      </div>

      {/* Message List */}
      <div className="card overflow-hidden">
        {loading ? <PageLoader /> : currentList.length === 0 ? (
          <div className="text-center py-16">
            <Mail className="w-14 h-14 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400 font-medium">{tab === 'inbox' ? 'No messages in inbox' : 'No sent messages'}</p>
            {tab === 'sent' && (
              <button onClick={() => setShowCompose(true)} className="btn-primary mt-4 text-sm inline-flex items-center gap-2">
                <PenSquare className="w-4 h-4" /> Compose Message
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-gray-50 dark:divide-gray-800">
            {currentList.map((msg) => (
              <div key={msg.id} className={`transition-colors ${!msg.isRead && tab === 'inbox' ? 'bg-violet-50/50 dark:bg-violet-900/10' : ''}`}>
                {/* Message Row */}
                <div
                  className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer group"
                  onClick={() => handleExpand(msg)}
                >
                  {tab === 'inbox' ? (
                    <Avatar src={msg.sender?.profileImage} name={msg.sender?.username} size="sm" />
                  ) : (
                    <Avatar src={msg.contact?.image} name={msg.contact?.fullName} size="sm" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm truncate ${!msg.isRead && tab === 'inbox' ? 'font-bold text-gray-900 dark:text-gray-100' : 'font-medium text-gray-700 dark:text-gray-300'}`}>
                        {tab === 'inbox' ? msg.sender?.username : msg.contact?.fullName}
                      </span>
                      {!msg.isRead && tab === 'inbox' && (
                        <span className="w-2 h-2 rounded-full bg-violet-600 flex-shrink-0" />
                      )}
                    </div>
                    <p className={`text-sm truncate ${!msg.isRead && tab === 'inbox' ? 'font-semibold text-gray-800 dark:text-gray-200' : 'text-gray-500 dark:text-gray-400'}`}>
                      {msg.subject}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{msg.body}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs text-gray-400 dark:text-gray-500">{formatDate(msg.createdAt)}</span>
                    {tab === 'inbox' && msg.isRead && <CheckCheck className="w-4 h-4 text-violet-400" />}
                    {tab === 'sent' && (
                      <button onClick={e => { e.stopPropagation(); setDeleteId(msg.id); }}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors opacity-0 group-hover:opacity-100">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    {expanded?.id === msg.id ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                  </div>
                </div>

                {/* Expanded Message */}
                {expanded?.id === msg.id && (
                  <div className="px-5 pb-5 pt-2 bg-gray-50 dark:bg-gray-800/30 border-t border-gray-100 dark:border-gray-800">
                    <div className="flex items-center justify-between mb-3">
                      <div className="space-y-0.5">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {tab === 'inbox' ? `From: ${msg.sender?.username} (${msg.sender?.email})` : `To: ${msg.contact?.fullName} (${msg.contact?.email || 'No email'})`}
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {new Date(msg.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-2">{msg.subject}</h3>
                    <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                      <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">{msg.body}</p>
                    </div>
                    {tab === 'inbox' && (
                      <button onClick={() => { setShowCompose(true); setSelectedContact(msg.contact); setSubject(`Re: ${msg.subject}`); }}
                        className="mt-3 btn-secondary text-sm flex items-center gap-2 py-2 px-4">
                        <Send className="w-3.5 h-3.5" /> Reply
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Compose Modal */}
      {showCompose && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowCompose(false)} />
          <div className="relative card p-6 w-full max-w-lg animate-slide-up shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <PenSquare className="w-5 h-5 text-violet-600" /> New Message
              </h2>
              <button onClick={() => setShowCompose(false)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSend} className="space-y-4">
              {/* Contact Selector */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">To (Contact) <span className="text-red-500">*</span></label>
                <div className="relative">
                  <div
                    className="input-field flex items-center justify-between cursor-pointer"
                    onClick={() => setShowContactDrop(!showContactDrop)}
                  >
                    {selectedContact ? (
                      <div className="flex items-center gap-2">
                        <Avatar src={selectedContact.image} name={selectedContact.fullName} size="sm" />
                        <span className="text-sm font-medium">{selectedContact.fullName}</span>
                        {selectedContact.company && <span className="text-xs text-gray-400">· {selectedContact.company}</span>}
                      </div>
                    ) : (
                      <span className="text-gray-400 text-sm">Select a contact...</span>
                    )}
                    <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  </div>

                  {showContactDrop && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-10 max-h-56 overflow-hidden">
                      <div className="p-2 border-b border-gray-100 dark:border-gray-800">
                        <input type="text" value={contactSearch} onChange={e => setContactSearch(e.target.value)}
                          placeholder="Search contacts..." className="input-field py-2 text-sm" autoFocus />
                      </div>
                      <div className="overflow-y-auto max-h-40">
                        {contacts.length === 0 ? (
                          <p className="text-center text-sm text-gray-400 py-4">No contacts found</p>
                        ) : contacts.map(c => (
                          <div key={c.id}
                            className="flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                            onClick={() => { setSelectedContact(c); setShowContactDrop(false); setContactSearch(''); }}>
                            <Avatar src={c.image} name={c.fullName} size="sm" />
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{c.fullName}</p>
                              <p className="text-xs text-gray-400 truncate">{c.email || c.company || 'No details'}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Subject <span className="text-red-500">*</span></label>
                <input type="text" value={subject} onChange={e => setSubject(e.target.value)}
                  placeholder="Enter subject..." className="input-field" />
              </div>

              {/* Body */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Message <span className="text-red-500">*</span></label>
                <textarea value={body} onChange={e => setBody(e.target.value)}
                  placeholder="Write your message here..." rows={5}
                  className="input-field resize-none" />
              </div>

              <div className="flex gap-3 pt-1">
                <button type="submit" disabled={sending} className="btn-primary flex items-center gap-2 flex-1 justify-center">
                  <Send className="w-4 h-4" /> {sending ? 'Sending...' : 'Send Message'}
                </button>
                <button type="button" onClick={() => setShowCompose(false)} className="btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteId}
        title="Delete Message"
        message="This message will be permanently deleted."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleteLoading}
      />
    </div>
  );
};

export default MessagesPage;
