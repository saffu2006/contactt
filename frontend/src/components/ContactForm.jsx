import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from '../hooks/useForm';
import { contactService } from '../services/contactService';
import { getImageUrl } from '../utils/helpers';
import { Camera, Star, Save, RotateCcw, User, Phone, Mail, MapPin, Building2, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

const initialValues = { fullName: '', phone: '', email: '', address: '', company: '', notes: '', isFavorite: false };

const validate = (values) => {
  const errors = {};
  if (!values.fullName.trim()) errors.fullName = 'Full name is required';
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Invalid email address';
  if (values.phone && !/^[\d\s\-+()]{7,15}$/.test(values.phone)) errors.phone = 'Invalid phone number';
  return errors;
};

const ContactForm = ({ contact, onSuccess }) => {
  const navigate = useNavigate();
  const fileRef = useRef();
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(contact?.image ? getImageUrl(contact.image) : null);
  const [loading, setLoading] = useState(false);
  const isEdit = !!contact;

  const { values, errors, handleChange, handleBlur, setFieldValue, reset, validateAll } = useForm(
    contact
      ? { fullName: contact.fullName, phone: contact.phone || '', email: contact.email || '', address: contact.address || '', company: contact.company || '', notes: contact.notes || '', isFavorite: contact.isFavorite }
      : initialValues,
    validate
  );

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateAll()) return;
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(values).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append('image', imageFile);

      if (isEdit) {
        await contactService.update(contact.id, fd);
        toast.success('Contact updated successfully!');
      } else {
        await contactService.create(fd);
        toast.success('Contact created successfully!');
      }
      onSuccess ? onSuccess() : navigate('/contacts');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    reset();
    setImageFile(null);
    setImagePreview(contact?.image ? getImageUrl(contact.image) : null);
  };

  const fields = [
    { name: 'fullName', label: 'Full Name', icon: User, placeholder: 'John Doe', required: true },
    { name: 'phone', label: 'Phone Number', icon: Phone, placeholder: '+1 (555) 000-0000' },
    { name: 'email', label: 'Email Address', icon: Mail, placeholder: 'john@example.com', type: 'email' },
    { name: 'address', label: 'Address', icon: MapPin, placeholder: '123 Main St, City, Country' },
    { name: 'company', label: 'Company', icon: Building2, placeholder: 'Acme Corporation' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Image Upload */}
      <div className="flex flex-col items-center gap-4">
        <div className="relative group">
          <div className="w-28 h-28 rounded-2xl overflow-hidden bg-gradient-to-br from-violet-100 to-indigo-100 dark:from-violet-900/30 dark:to-indigo-900/30 flex items-center justify-center border-2 border-dashed border-violet-300 dark:border-violet-700">
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <User className="w-12 h-12 text-violet-400" />
            )}
          </div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="absolute -bottom-2 -right-2 w-9 h-9 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg hover:scale-110 transition-transform"
          >
            <Camera className="w-4 h-4" />
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">Click camera icon to upload photo</p>
      </div>

      {/* Fields Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map(({ name, label, icon: Icon, placeholder, type = 'text', required }) => (
          <div key={name} className={name === 'address' ? 'md:col-span-2' : ''}>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              {label} {required && <span className="text-red-500">*</span>}
            </label>
            <div className="relative">
              <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type={type}
                name={name}
                value={values[name]}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder={placeholder}
                className={`input-field pl-10 ${errors[name] ? 'border-red-400 focus:ring-red-400' : ''}`}
              />
            </div>
            {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name]}</p>}
          </div>
        ))}

        {/* Notes */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Notes</label>
          <div className="relative">
            <FileText className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
            <textarea
              name="notes"
              value={values.notes}
              onChange={handleChange}
              placeholder="Add any notes about this contact..."
              rows={3}
              className="input-field pl-10 resize-none"
            />
          </div>
        </div>
      </div>

      {/* Favorite Toggle */}
      <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
        <button
          type="button"
          onClick={() => setFieldValue('isFavorite', !values.isFavorite)}
          className={`flex items-center gap-2 transition-all duration-200 ${values.isFavorite ? 'text-amber-500' : 'text-gray-400 hover:text-amber-400'}`}
        >
          <Star className={`w-5 h-5 ${values.isFavorite ? 'fill-amber-500' : ''}`} />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {values.isFavorite ? 'Added to Favorites' : 'Add to Favorites'}
          </span>
        </button>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 flex-1 justify-center">
          <Save className="w-4 h-4" />
          {loading ? 'Saving...' : isEdit ? 'Update Contact' : 'Save Contact'}
        </button>
        <button type="button" onClick={handleReset} className="btn-secondary flex items-center gap-2">
          <RotateCcw className="w-4 h-4" />
          Reset
        </button>
      </div>
    </form>
  );
};

export default ContactForm;
