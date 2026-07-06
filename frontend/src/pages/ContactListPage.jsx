import { useState, useEffect, useCallback } from 'react';
import { contactService } from '../services/contactService';
import Avatar from '../components/Avatar';
import ConfirmModal from '../components/ConfirmModal';
import ContactForm from '../components/ContactForm';
import { PageLoader } from '../components/Spinner';
import { Search, Filter, Edit2, Trash2, Star, ChevronLeft, ChevronRight,
  ChevronUp, ChevronDown, Users, X, Phone, Mail, Building2, Globe
} from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDate } from '../utils/helpers';

const ContactListPage = () => {
  const [contacts, setContacts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterFav, setFilterFav] = useState(false);
  const [sort, setSort] = useState({ field: 'createdAt', order: 'desc' });
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [editContact, setEditContact] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchContacts = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await contactService.getAll({
        page,
        limit: 10,
        search,
        favorite: filterFav ? true : undefined,
        sort: sort.field,
        order: sort.order,
      });
      setContacts(res.data.data.contacts);
      setPagination(res.data.data.pagination);
    } catch {
      toast.error('Failed to load contacts');
    } finally {
      setLoading(false);
    }
  }, [search, filterFav, sort]);

  useEffect(() => {
    setCurrentPage(1);
    const t = setTimeout(() => fetchContacts(1), 300);
    return () => clearTimeout(t);
  }, [fetchContacts]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchContacts(page);
  };

  const handleSort = (field) => {
    setSort((prev) => ({ field, order: prev.field === field && prev.order === 'asc' ? 'desc' : 'asc' }));
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await contactService.delete(deleteId);
      toast.success('Contact deleted');
      setDeleteId(null);
      fetchContacts(currentPage);
    } catch {
      toast.error('Failed to delete contact');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleToggleFavorite = async (id) => {
    try {
      const res = await contactService.toggleFavorite(id);
      toast.success(res.data.message);
      setContacts((prev) => prev.map((c) => c.id === id ? { ...c, isFavorite: !c.isFavorite } : c));
    } catch {
      toast.error('Failed to update favorite');
    }
  };

  const SortIcon = ({ field }) => {
    if (sort.field !== field) return <ChevronUp className="w-3.5 h-3.5 text-gray-300" />;
    return sort.order === 'asc'
      ? <ChevronUp className="w-3.5 h-3.5 text-violet-600" />
      : <ChevronDown className="w-3.5 h-3.5 text-violet-600" />;
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <Users className="w-6 h-6 text-violet-600" /> All Contacts
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{pagination.total} contacts total</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, phone, company..."
            className="input-field pl-10 pr-10"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          onClick={() => setFilterFav(!filterFav)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 border ${
            filterFav
              ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400'
              : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-amber-300'
          }`}
        >
          <Filter className="w-4 h-4" />
          {filterFav ? 'Showing Favorites' : 'Filter Favorites'}
        </button>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <PageLoader />
        ) : contacts.length === 0 ? (
          <div className="text-center py-16">
            <Users className="w-14 h-14 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400 font-medium">No contacts found</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                  {[
                    { label: 'Contact', field: 'fullName' },
                    { label: 'Phone', field: null },
                    { label: 'Company', field: 'company' },
                    { label: 'Added', field: 'createdAt' },
                    { label: 'Actions', field: null },
                  ].map(({ label, field }) => (
                    <th key={label} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      {field ? (
                        <button onClick={() => handleSort(field)} className="flex items-center gap-1 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">
                          {label} <SortIcon field={field} />
                        </button>
                      ) : label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                {contacts.map((contact) => (
                  <tr key={contact.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar src={contact.image} name={contact.fullName} size="sm" />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{contact.fullName}</span>
                            {contact.isFavorite && <Star className="w-3 h-3 text-amber-500 fill-amber-500" />}
                            {contact.isDefault && (
                              <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-semibold">
                                <Globe className="w-2.5 h-2.5" /> Default
                              </span>
                            )}
                          </div>
                          {contact.email && (
                            <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                              <Mail className="w-3 h-3" /> {contact.email}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {contact.phone
                        ? <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400"><Phone className="w-3.5 h-3.5" /> {contact.phone}</div>
                        : <span className="text-gray-300 dark:text-gray-600 text-sm">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      {contact.company
                        ? <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400"><Building2 className="w-3.5 h-3.5" /> {contact.company}</div>
                        : <span className="text-gray-300 dark:text-gray-600 text-sm">—</span>}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{formatDate(contact.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleToggleFavorite(contact.id)}
                          className={`p-1.5 rounded-lg transition-colors ${contact.isFavorite ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20' : 'text-gray-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20'}`}
                        >
                          <Star className={`w-4 h-4 ${contact.isFavorite ? 'fill-amber-500' : ''}`} />
                        </button>
                        {!contact.isDefault && (
                          <>
                            <button
                              onClick={() => setEditContact(contact)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteId(contact.id)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-800">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Showing {(currentPage - 1) * 10 + 1}–{Math.min(currentPage * 10, pagination.total)} of {pagination.total}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => handlePageChange(p)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${p === currentPage ? 'bg-violet-600 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400'}`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === pagination.pages}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setEditContact(null)} />
          <div className="relative card p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-slide-up shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Edit Contact</h2>
              <button onClick={() => setEditContact(null)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <ContactForm
              contact={editContact}
              onSuccess={() => { setEditContact(null); fetchContacts(currentPage); }}
            />
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteId}
        title="Delete Contact"
        message="This action cannot be undone. The contact will be permanently removed."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleteLoading}
      />
    </div>
  );
};

export default ContactListPage;
