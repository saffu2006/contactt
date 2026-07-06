import { useState, useEffect, useCallback } from 'react';
import { contactService } from '../services/contactService';
import Avatar from '../components/Avatar';
import ConfirmModal from '../components/ConfirmModal';
import { PageLoader } from '../components/Spinner';
import { Heart, Search, Star, Phone, Mail, Building2, X } from 'lucide-react';
import toast from 'react-hot-toast';

const FavoritesPage = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [removeId, setRemoveId] = useState(null);
  const [removeLoading, setRemoveLoading] = useState(false);

  const fetchFavorites = useCallback(async () => {
    setLoading(true);
    try {
      const res = await contactService.getAll({ favorite: true, search, limit: 100 });
      setContacts(res.data.data.contacts);
    } catch {
      toast.error('Failed to load favorites');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(fetchFavorites, 300);
    return () => clearTimeout(t);
  }, [fetchFavorites]);

  const handleRemoveFavorite = async () => {
    setRemoveLoading(true);
    try {
      await contactService.toggleFavorite(removeId);
      toast.success('Removed from favorites');
      setRemoveId(null);
      fetchFavorites();
    } catch {
      toast.error('Failed to update');
    } finally {
      setRemoveLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <Heart className="w-6 h-6 text-rose-500 fill-rose-500" /> Favorites
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{contacts.length} favorite contacts</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search favorites..." className="input-field pl-10 pr-10" />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {loading ? (
        <PageLoader />
      ) : contacts.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="w-20 h-20 rounded-full bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-4">
            <Heart className="w-10 h-10 text-rose-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">No favorites yet</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Star contacts to add them to your favorites list</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {contacts.map((contact) => (
            <div key={contact.id} className="card-hover p-5 group">
              <div className="flex items-start justify-between mb-4">
                <Avatar src={contact.image} name={contact.fullName} size="lg" />
                <button
                  onClick={() => setRemoveId(contact.id)}
                  className="p-1.5 rounded-lg text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors opacity-0 group-hover:opacity-100"
                  title="Remove from favorites"
                >
                  <Star className="w-4 h-4 fill-amber-500" />
                </button>
              </div>
              <h3 className="font-bold text-gray-900 dark:text-gray-100 truncate">{contact.fullName}</h3>
              <div className="mt-2 space-y-1">
                {contact.email && (
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 truncate">
                    <Mail className="w-3.5 h-3.5 flex-shrink-0 text-violet-500" /> {contact.email}
                  </div>
                )}
                {contact.phone && (
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <Phone className="w-3.5 h-3.5 flex-shrink-0 text-emerald-500" /> {contact.phone}
                  </div>
                )}
                {contact.company && (
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 truncate">
                    <Building2 className="w-3.5 h-3.5 flex-shrink-0 text-indigo-500" /> {contact.company}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={!!removeId}
        title="Remove from Favorites"
        message="Are you sure you want to remove this contact from favorites?"
        onConfirm={handleRemoveFavorite}
        onCancel={() => setRemoveId(null)}
        loading={removeLoading}
      />
    </div>
  );
};

export default FavoritesPage;
